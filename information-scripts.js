// HighNoon Contract Information Query Script
// This script queries all available information from the deployed HighNoon contracts

// Import ethers for Node.js environment
let ethers;
if (typeof window === 'undefined') {
    // Node.js environment
    ethers = require('ethers');
} else {
    // Browser environment - assume ethers is loaded globally
    if (typeof window.ethers === 'undefined') {
        console.error('Ethers.js not found. Please load ethers.js before using this script.');
    } else {
        ethers = window.ethers;
    }
}

// Contract addresses and network configuration
const CONFIG = {
    RPC_URL: "https://rpc.basecamp.t.raas.gelato.cloud",
    CHAIN_ID: 123420001114,
    NOON_MANAGER_PROXY: "0x85FF8beAbfF857c1A5cb21a57f311F676948Fb7f",
    NETWORK_NAME: "basecamp",
    CURRENCY_SYMBOL: "CAMP",
    BLOCK_EXPLORER: "https://basecamp.cloud.blockscout.com/"
};

// Simplified ABIs for querying (view functions only)
const NOON_MANAGER_ABI = [
    // Basic contract info
    "function DEFAULT_ADMIN_ROLE() view returns (bytes32)",
    "function SIGNER_ROLE() view returns (bytes32)",
    "function UPGRADER_ROLE() view returns (bytes32)",
    "function UPGRADE_INTERFACE_VERSION() view returns (string)",

    // Game and fee settings
    "function gameIdCounter() view returns (uint256)",
    "function minGameEntryFee() view returns (uint256)",
    "function minTournamentEntryFee() view returns (uint256)",
    "function totalFees() view returns (uint256)",

    // Token contract reference
    "function noonToken() view returns (address)",

    // User mappings
    "function userScores(address) view returns (uint256)",
    "function userGameCount(address) view returns (uint256)",
    "function userNonces(address) view returns (uint256)",
    "function userTournamentCount(address) view returns (uint256)",
    "function userTournamentWins(address) view returns (uint256)",

    // Referral system
    "function referredBy(address) view returns (address)",
    "function referralCount(address) view returns (uint256)",
    "function referralRewards(address) view returns (uint256)",

    // Tournament system
    "function tournamentIdCounter() view returns (uint256)",
    "function activeTournaments(address) view returns (uint256)",
    "function tournaments(uint256) view returns (tuple(address player, uint256 entryFee, uint256 stakeAmount, uint256 startTimestamp, uint8 status, uint8 currentStage, uint256 totalScore, uint256 roundsWon, uint256 roundsLost, bool rewardClaimed))",
    "function tournamentRoundCount(uint256) view returns (uint256)",

    // Advanced query functions
    "function getPlayerInfo(address player) view returns (tuple(address player, uint256 score, uint256 rank))",
    "function getPlayerRank(address player) view returns (uint256)",
    "function getTopPlayers(uint256 count) view returns (tuple(address player, uint256 score, uint256 rank)[])",
    "function getPlayerTournamentStats(address player) view returns (uint256 tournamentCount, uint256 tournamentWins, uint256 winRate)",
    "function getActiveTournament(address player) view returns (tuple(uint256 tournamentId, address creator, uint256 entryFee, uint256 stakeAmount, uint8 stage, bool isActive, uint256 createdAt, uint256 prizePool, address[] participants))",
    "function getTournamentDetails(uint256 tournamentId) view returns (tuple(uint256 tournamentId, address creator, uint256 entryFee, uint256 stakeAmount, uint8 stage, bool isActive, uint256 createdAt, uint256 prizePool, address[] participants))",

    // Game sessions
    "function gameSessions(uint256) view returns (tuple(address player, uint256 entryFee, bool isCompleted, uint256 score, uint256 startTime))",

    // Utility functions
    "function hasRole(bytes32 role, address account) view returns (bool)",
    "function isTxHashUsed(bytes32 txHash) view returns (bool)"
];

const NOON_TOKEN_ABI = [
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function decimals() view returns (uint8)",
    "function totalSupply() view returns (uint256)",
    "function balanceOf(address account) view returns (uint256)",
    "function allowance(address owner, address spender) view returns (uint256)",
    "function MINTER_ROLE() view returns (bytes32)",
    "function DEFAULT_ADMIN_ROLE() view returns (bytes32)",
    "function hasRole(bytes32 role, address account) view returns (bool)"
];

// Initialize ethers (assuming it's loaded globally or via CDN)
let provider, noonManagerContract, noonTokenContract;

async function initializeContracts() {
    try {
        console.log("🚀 Initializing connection to HighNoon contracts...");
        console.log(`Network: ${CONFIG.NETWORK_NAME} (Chain ID: ${CONFIG.CHAIN_ID})`);
        console.log(`RPC: ${CONFIG.RPC_URL}`);
        console.log(`Contract: ${CONFIG.NOON_MANAGER_PROXY}`);

        // Initialize provider
        provider = new ethers.JsonRpcProvider(CONFIG.RPC_URL);

        // Test connection
        const network = await provider.getNetwork();
        console.log(`✅ Connected to network: ${network.name} (${network.chainId})`);

        // Initialize contracts
        noonManagerContract = new ethers.Contract(CONFIG.NOON_MANAGER_PROXY, NOON_MANAGER_ABI, provider);

        // Get token contract address
        const tokenAddress = await noonManagerContract.noonToken();
        console.log(`📄 NoonToken contract: ${tokenAddress}`);

        noonTokenContract = new ethers.Contract(tokenAddress, NOON_TOKEN_ABI, provider);

        console.log("✅ Contracts initialized successfully!\n");
        return true;
    } catch (error) {
        console.error("❌ Failed to initialize contracts:", error.message);
        return false;
    }
}

async function queryContractInfo() {
    console.log("📋 =========================");
    console.log("📋 CONTRACT INFORMATION");
    console.log("📋 =========================");

    try {
        // Basic contract info
        const adminRole = await noonManagerContract.DEFAULT_ADMIN_ROLE();
        const signerRole = await noonManagerContract.SIGNER_ROLE();
        const upgraderRole = await noonManagerContract.UPGRADER_ROLE();
        const version = await noonManagerContract.UPGRADE_INTERFACE_VERSION();

        console.log(`Admin Role: ${adminRole}`);
        console.log(`Signer Role: ${signerRole}`);
        console.log(`Upgrader Role: ${upgraderRole}`);
        console.log(`Version: ${version}`);

        // Game settings
        const gameIdCounter = await noonManagerContract.gameIdCounter();
        const minGameFee = await noonManagerContract.minGameEntryFee();
        const minTournamentFee = await noonManagerContract.minTournamentEntryFee();
        const totalFees = await noonManagerContract.totalFees();

        console.log(`\n🎮 Game Settings:`);
        console.log(`Game ID Counter: ${gameIdCounter}`);
        console.log(`Min Game Entry Fee: ${ethers.formatEther(minGameFee)} ${CONFIG.CURRENCY_SYMBOL}`);
        console.log(`Min Tournament Entry Fee: ${ethers.formatEther(minTournamentFee)} ${CONFIG.CURRENCY_SYMBOL}`);
        console.log(`Total Fees Collected: ${ethers.formatEther(totalFees)} ${CONFIG.CURRENCY_SYMBOL}`);

        // Tournament info
        const tournamentIdCounter = await noonManagerContract.tournamentIdCounter();
        console.log(`\n🏆 Tournament Settings:`);
        console.log(`Tournament ID Counter: ${tournamentIdCounter}`);

    } catch (error) {
        console.error("❌ Error querying contract info:", error.message);
    }
}

async function queryTokenInfo() {
    console.log("\n💰 =========================");
    console.log("💰 TOKEN INFORMATION");
    console.log("💰 =========================");

    try {
        const name = await noonTokenContract.name();
        const symbol = await noonTokenContract.symbol();
        const decimals = await noonTokenContract.decimals();
        const totalSupply = await noonTokenContract.totalSupply();
        const minterRole = await noonTokenContract.MINTER_ROLE();

        console.log(`Token Name: ${name}`);
        console.log(`Token Symbol: ${symbol}`);
        console.log(`Decimals: ${decimals}`);
        console.log(`Total Supply: ${ethers.formatUnits(totalSupply, decimals)} ${symbol}`);
        console.log(`Minter Role: ${minterRole}`);

        // Check if NoonManager has minter role
        const hasMinterRole = await noonTokenContract.hasRole(minterRole, CONFIG.NOON_MANAGER_PROXY);
        console.log(`NoonManager has Minter Role: ${hasMinterRole ? '✅' : '❌'}`);

    } catch (error) {
        console.error("❌ Error querying token info:", error.message);
    }
}

async function queryUserInfo(userAddress) {
    if (!userAddress || !ethers.isAddress(userAddress)) {
        console.log("⚠️  Please provide a valid user address to query user-specific information");
        return;
    }

    console.log(`\n👤 =========================`);
    console.log(`👤 USER INFORMATION: ${userAddress}`);
    console.log(`👤 =========================`);

    try {
        // Basic user stats
        const userScore = await noonManagerContract.userScores(userAddress);
        const gameCount = await noonManagerContract.userGameCount(userAddress);
        const nonce = await noonManagerContract.userNonces(userAddress);
        const tournamentCount = await noonManagerContract.userTournamentCount(userAddress);
        const tournamentWins = await noonManagerContract.userTournamentWins(userAddress);

        console.log(`💯 Total Score: ${userScore}`);
        console.log(`🎮 Games Played: ${gameCount}`);
        console.log(`🔢 Current Nonce: ${nonce}`);
        console.log(`🏆 Tournaments Played: ${tournamentCount}`);
        console.log(`🥇 Tournament Wins: ${tournamentWins}`);

        // Referral info
        const referrer = await noonManagerContract.referredBy(userAddress);
        const referralCount = await noonManagerContract.referralCount(userAddress);
        const referralRewards = await noonManagerContract.referralRewards(userAddress);

        console.log(`\n👥 Referral Info:`);
        console.log(`Referred By: ${referrer !== ethers.ZeroAddress ? referrer : 'None'}`);
        console.log(`Users Referred: ${referralCount}`);
        console.log(`Referral Rewards: ${referralRewards}`);

        // Player ranking info
        const playerInfo = await noonManagerContract.getPlayerInfo(userAddress);
        const tournamentStats = await noonManagerContract.getPlayerTournamentStats(userAddress);

        console.log(`\n📊 Player Stats:`);
        console.log(`Rank: ${playerInfo.rank === 0n ? 'Unranked' : playerInfo.rank}`);
        console.log(`Tournament Win Rate: ${tournamentStats.winRate}%`);

        // Token balance
        const tokenBalance = await noonTokenContract.balanceOf(userAddress);
        const tokenSymbol = await noonTokenContract.symbol();
        const tokenDecimals = await noonTokenContract.decimals();

        console.log(`\n💰 Token Holdings:`);
        console.log(`${tokenSymbol} Balance: ${ethers.formatUnits(tokenBalance, tokenDecimals)}`);

        // Active tournament
        try {
            const activeTournamentId = await noonManagerContract.activeTournaments(userAddress);
            if (activeTournamentId > 0) {
                const activeTournament = await noonManagerContract.getActiveTournament(userAddress);
                console.log(`\n🏟️  Active Tournament:`);
                console.log(`Tournament ID: ${activeTournament.tournamentId}`);
                console.log(`Stage: ${activeTournament.stage}`);
                console.log(`Entry Fee: ${ethers.formatEther(activeTournament.entryFee)} ${CONFIG.CURRENCY_SYMBOL}`);
                console.log(`Stake Amount: ${ethers.formatEther(activeTournament.stakeAmount)} ${CONFIG.CURRENCY_SYMBOL}`);
                console.log(`Prize Pool: ${ethers.formatEther(activeTournament.prizePool)} ${CONFIG.CURRENCY_SYMBOL}`);
                console.log(`Participants: ${activeTournament.participants.length}`);
            } else {
                console.log(`\n🏟️  Active Tournament: None`);
            }
        } catch (error) {
            console.log(`\n🏟️  Active Tournament: None or error querying`);
        }

    } catch (error) {
        console.error("❌ Error querying user info:", error.message);
    }
}

async function queryLeaderboard(topCount = 10) {
    console.log(`\n🏅 =========================`);
    console.log(`🏅 LEADERBOARD (Top ${topCount})`);
    console.log(`🏅 =========================`);

    try {
        const topPlayers = await noonManagerContract.getTopPlayers(topCount);

        if (topPlayers.length === 0) {
            console.log("No players found on leaderboard");
            return;
        }

        console.log("Rank | Address                                    | Score");
        console.log("-".repeat(65));

        for (const player of topPlayers) {
            console.log(`${String(player.rank).padStart(4)} | ${player.player} | ${player.score}`);
        }

    } catch (error) {
        console.error("❌ Error querying leaderboard:", error.message);
    }
}

async function queryRecentGames(gameCount = 5) {
    console.log(`\n🎯 =========================`);
    console.log(`🎯 RECENT GAMES (Last ${gameCount})`);
    console.log(`🎯 =========================`);

    try {
        const currentGameId = await noonManagerContract.gameIdCounter();
        const startId = currentGameId > gameCount ? currentGameId - BigInt(gameCount) : 1n;

        console.log("Game ID | Player                                     | Score | Completed | Entry Fee");
        console.log("-".repeat(85));

        for (let i = startId; i < currentGameId; i++) {
            try {
                const game = await noonManagerContract.gameSessions(i);
                const feeEther = ethers.formatEther(game.entryFee);
                console.log(`${String(i).padStart(7)} | ${game.player} | ${String(game.score).padStart(5)} | ${game.isCompleted ? '✅' : '❌'} | ${feeEther} ${CONFIG.CURRENCY_SYMBOL}`);
            } catch (error) {
                // Game might not exist, skip
                continue;
            }
        }

    } catch (error) {
        console.error("❌ Error querying recent games:", error.message);
    }
}

async function queryTournaments(tournamentCount = 5) {
    console.log(`\n🏟️  =========================`);
    console.log(`🏟️  RECENT TOURNAMENTS (Last ${tournamentCount})`);
    console.log(`🏟️  =========================`);

    try {
        const currentTournamentId = await noonManagerContract.tournamentIdCounter();
        const startId = currentTournamentId > tournamentCount ? currentTournamentId - BigInt(tournamentCount) : 1n;

        console.log("ID | Player                                     | Stage       | Status    | Score | Rounds W/L | Stake");
        console.log("-".repeat(105));

        const stageNames = ['LAST_16', 'QUARTER_FINALS', 'SEMI_FINALS', 'FINAL', 'CHAMPION'];
        const statusNames = ['ACTIVE', 'COMPLETED', 'ELIMINATED'];

        for (let i = startId; i < currentTournamentId; i++) {
            try {
                const tournament = await noonManagerContract.tournaments(i);
                if (tournament.player === ethers.ZeroAddress) {
                    continue; // Skip empty tournaments
                }
                
                const stageName = stageNames[tournament.currentStage] || `Stage ${tournament.currentStage}`;
                const statusName = statusNames[tournament.status] || `Status ${tournament.status}`;
                const stakeEther = ethers.formatEther(tournament.stakeAmount);
                
                console.log(`${String(i).padStart(2)} | ${tournament.player} | ${stageName.padEnd(11)} | ${statusName.padEnd(9)} | ${String(tournament.totalScore).padStart(5)} | ${String(tournament.roundsWon).padStart(6)}/${String(tournament.roundsLost).padStart(1)} | ${stakeEther} ${CONFIG.CURRENCY_SYMBOL}`);
            } catch (error) {
                // Tournament might not exist, skip
                continue;
            }
        }

    } catch (error) {
        console.error("❌ Error querying tournaments:", error.message);
    }
}

// Main execution function
async function queryAllInformation(userAddress = null) {
    console.log("🔍 HighNoon Contract Information Query Tool");
    console.log("==========================================\n");

    // Initialize contracts
    if (!await initializeContracts()) {
        return;
    }

    // Query all information
    await queryContractInfo();
    await queryTokenInfo();
    await queryLeaderboard(10);
    await queryRecentGames(5);
    await queryTournaments(5);

    // Query user-specific info if address provided
    if (userAddress) {
        await queryUserInfo(userAddress);
    }

    console.log("\n✅ Query completed!");
    console.log(`🌐 View on Block Explorer: ${CONFIG.BLOCK_EXPLORER}address/${CONFIG.NOON_MANAGER_PROXY}`);
}

// Usage examples:
// queryAllInformation(); // Query general information
// queryAllInformation("0x..."); // Query general + user-specific information

// Export functions for individual use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeContracts,
        queryContractInfo,
        queryTokenInfo,
        queryUserInfo,
        queryLeaderboard,
        queryRecentGames,
        queryTournaments,
        queryAllInformation,
        CONFIG
    };
}

// Auto-run if called directly (for browser usage)
if (typeof window !== 'undefined') {
    // Browser environment - expose to global scope
    window.HighNoonQuery = {
        initializeContracts,
        queryContractInfo,
        queryTokenInfo,
        queryUserInfo,
        queryLeaderboard,
        queryRecentGames,
        queryTournaments,
        queryAllInformation,
        CONFIG
    };

    console.log("HighNoon Query functions available at window.HighNoonQuery");
    console.log("Example usage:");
    console.log("  HighNoonQuery.queryAllInformation()");
    console.log("  HighNoonQuery.queryUserInfo('0x...')");
    console.log("  HighNoonQuery.queryLeaderboard(20)");
}
