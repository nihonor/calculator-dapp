import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

const deployCalculator: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const result = await deploy("Calculator", {
    from: deployer,
    // No constructor arguments needed
    args: [],
    log: true,
    autoMine: true,
  });

  console.log("Calculator contract deployed to:", result.address);
};

export default deployCalculator;

deployCalculator.tags = ["Calculator"];
