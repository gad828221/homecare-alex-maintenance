import { brandAppliancePages as phase1 } from "./brandApplianceData";
import { brandAppliancePages2 as phase2 } from "./brandApplianceData2";

export type { BrandApplianceData, BrandFault } from "./brandApplianceData";

export const brandAppliancePages = [...phase1, ...phase2];
