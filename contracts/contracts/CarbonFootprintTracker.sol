// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title CarbonFootprintTracker
 * @dev Records and verifies carbon footprint data for e-commerce transactions
 * @author Sanjithavarshini M K
 */
contract CarbonFootprintTracker {

    address public owner;

    struct CarbonRecord {
        string  orderId;
        address buyer;
        uint256 totalCarbonGrams;   // CO2 in grams
        uint256 productCount;
        uint256 timestamp;
        bool    verified;
        string  ipfsHash;           // Optional: IPFS hash for full order data
    }

    struct ProductCarbon {
        string  productId;
        string  productName;
        uint256 carbonGramsPerUnit;
        uint256 quantity;
    }

    // orderId => CarbonRecord
    mapping(string => CarbonRecord) public carbonRecords;

    // orderId => ProductCarbon[]
    mapping(string => ProductCarbon[]) public orderProducts;

    // buyer address => total carbon (lifetime)
    mapping(address => uint256) public totalCarbonByUser;

    // buyer address => order IDs
    mapping(address => string[]) public userOrders;

    // All order IDs (for leaderboard)
    string[] public allOrderIds;

    // Events
    event CarbonRecorded(
        string indexed orderId,
        address indexed buyer,
        uint256 totalCarbonGrams,
        uint256 timestamp
    );
    event CarbonVerified(string indexed orderId, address verifiedBy);
    event OwnerChanged(address indexed oldOwner, address indexed newOwner);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not contract owner");
        _;
    }

    modifier orderExists(string memory orderId) {
        require(carbonRecords[orderId].timestamp != 0, "Order not found");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Record carbon footprint for an order
     */
    function recordCarbon(
        string memory orderId,
        uint256 totalCarbonGrams,
        string[] memory productIds,
        string[] memory productNames,
        uint256[] memory carbonPerUnit,
        uint256[] memory quantities,
        string memory ipfsHash
    ) external {
        require(bytes(orderId).length > 0, "Invalid orderId");
        require(carbonRecords[orderId].timestamp == 0, "Order already recorded");
        require(productIds.length == carbonPerUnit.length, "Array mismatch");
        require(productIds.length == quantities.length, "Array mismatch");

        // Store main record
        carbonRecords[orderId] = CarbonRecord({
            orderId:          orderId,
            buyer:            msg.sender,
            totalCarbonGrams: totalCarbonGrams,
            productCount:     productIds.length,
            timestamp:        block.timestamp,
            verified:         false,
            ipfsHash:         ipfsHash
        });

        // Store product breakdown
        for (uint256 i = 0; i < productIds.length; i++) {
            orderProducts[orderId].push(ProductCarbon({
                productId:          productIds[i],
                productName:        productNames[i],
                carbonGramsPerUnit: carbonPerUnit[i],
                quantity:           quantities[i]
            }));
        }

        // Update user totals
        totalCarbonByUser[msg.sender] += totalCarbonGrams;
        userOrders[msg.sender].push(orderId);
        allOrderIds.push(orderId);

        emit CarbonRecorded(orderId, msg.sender, totalCarbonGrams, block.timestamp);
    }

    /**
     * @dev Verify a carbon record (only owner/admin)
     */
    function verifyRecord(string memory orderId)
        external
        onlyOwner
        orderExists(orderId)
    {
        carbonRecords[orderId].verified = true;
        emit CarbonVerified(orderId, msg.sender);
    }

    /**
     * @dev Get carbon record for an order
     */
    function getCarbonRecord(string memory orderId)
        external
        view
        orderExists(orderId)
        returns (CarbonRecord memory)
    {
        return carbonRecords[orderId];
    }

    /**
     * @dev Get product breakdown for an order
     */
    function getOrderProducts(string memory orderId)
        external
        view
        orderExists(orderId)
        returns (ProductCarbon[] memory)
    {
        return orderProducts[orderId];
    }

    /**
     * @dev Get user's lifetime carbon and order count
     */
    function getUserStats(address user)
        external
        view
        returns (uint256 totalCarbon, uint256 orderCount)
    {
        return (totalCarbonByUser[user], userOrders[user].length);
    }

    /**
     * @dev Get all order IDs (for leaderboard queries)
     */
    function getAllOrderIds() external view returns (string[] memory) {
        return allOrderIds;
    }

    /**
     * @dev Get user's order IDs
     */
    function getUserOrderIds(address user) external view returns (string[] memory) {
        return userOrders[user];
    }

    /**
     * @dev Transfer ownership
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid address");
        emit OwnerChanged(owner, newOwner);
        owner = newOwner;
    }

    /**
     * @dev Get total orders recorded
     */
    function getTotalOrders() external view returns (uint256) {
        return allOrderIds.length;
    }
}
