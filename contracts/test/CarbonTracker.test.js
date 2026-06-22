const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CarbonFootprintTracker", function () {
  let contract;
  let owner, buyer1, buyer2;

  beforeEach(async () => {
    [owner, buyer1, buyer2] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("CarbonFootprintTracker");
    contract = await Factory.deploy();
    await contract.waitForDeployment();
  });

  it("should deploy with correct owner", async () => {
    expect(await contract.owner()).to.equal(owner.address);
  });

  it("should record carbon for an order", async () => {
    const tx = await contract.connect(buyer1).recordCarbon(
      "ORDER-001",
      5000,
      ["P1", "P2"],
      ["Laptop", "Phone"],
      [3000, 2000],
      [1, 1],
      ""
    );
    await tx.wait();

    const record = await contract.getCarbonRecord("ORDER-001");
    expect(record.orderId).to.equal("ORDER-001");
    expect(record.buyer).to.equal(buyer1.address);
    expect(record.totalCarbonGrams).to.equal(5000);
    expect(record.verified).to.equal(false);
  });

  it("should prevent duplicate order recording", async () => {
    await contract.connect(buyer1).recordCarbon("ORDER-002", 1000, ["P1"], ["Item"], [1000], [1], "");
    await expect(
      contract.connect(buyer1).recordCarbon("ORDER-002", 1000, ["P1"], ["Item"], [1000], [1], "")
    ).to.be.revertedWith("Order already recorded");
  });

  it("should verify record (owner only)", async () => {
    await contract.connect(buyer1).recordCarbon("ORDER-003", 2000, ["P1"], ["Shoe"], [2000], [1], "");
    await contract.connect(owner).verifyRecord("ORDER-003");
    const record = await contract.getCarbonRecord("ORDER-003");
    expect(record.verified).to.equal(true);
  });

  it("should reject verify from non-owner", async () => {
    await contract.connect(buyer1).recordCarbon("ORDER-004", 500, ["P1"], ["Cup"], [500], [1], "");
    await expect(
      contract.connect(buyer2).verifyRecord("ORDER-004")
    ).to.be.revertedWith("Not contract owner");
  });

  it("should track user cumulative carbon", async () => {
    await contract.connect(buyer1).recordCarbon("ORDER-005", 3000, ["P1"], ["A"], [3000], [1], "");
    await contract.connect(buyer1).recordCarbon("ORDER-006", 2000, ["P2"], ["B"], [2000], [1], "");

    const [total, count] = await contract.getUserStats(buyer1.address);
    expect(total).to.equal(5000);
    expect(count).to.equal(2);
  });

  it("should return product breakdown", async () => {
    await contract.connect(buyer1).recordCarbon(
      "ORDER-007", 4500,
      ["P1", "P2"],
      ["TV", "Cable"],
      [4000, 500],
      [1, 1],
      ""
    );
    const products = await contract.getOrderProducts("ORDER-007");
    expect(products.length).to.equal(2);
    expect(products[0].productName).to.equal("TV");
  });
});
