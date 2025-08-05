// Test script for querying HighNoon contract information
// Run with: node test-query.js

const { ethers } = require("ethers");

// Import our query functions
const {
    queryAllInformation,
    queryUserInfo,
    queryLeaderboard,
    queryContractInfo,
    queryTokenInfo,
    CONFIG
} = require("./information-scripts.js");

async function main() {
    console.log("🧪 Testing HighNoon Contract Query Script");
    console.log("=========================================\n");

    try {
        // Test 1: Query all general information
        console.log("📊 Test 1: Querying all general contract information...\n");
        await queryAllInformation();

        console.log("\n" + "=".repeat(50));
        console.log("📊 Test 2: Querying specific functions...\n");

        // Test 2: Query specific functions individually
        await queryContractInfo();
        await queryTokenInfo();
        await queryLeaderboard(5);

        // Test 3: Query user info (example with zero address)
        console.log("\n" + "=".repeat(50));
        console.log("📊 Test 3: Querying user information (example)...\n");

        // You can replace this with an actual user address if you have one
        const exampleUserAddress = "0xB59f3ffd2717ed9627BdB984d164154bad6D1973";
        await queryUserInfo(exampleUserAddress);

        console.log("\n✅ All tests completed successfully!");

    } catch (error) {
        console.error("❌ Test failed:", error.message);
        console.error(error.stack);
    }
}

// Run the test if this file is executed directly
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { main }; 