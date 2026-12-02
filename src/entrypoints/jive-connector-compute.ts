import { providerAbstract } from "jive-abstract-connector/tools/provider-abstract.ts";
import { runResourceCli } from "jive-abstract-connector/tools/resource-cli/public/cli.ts";
import { name, version } from "../../package.json";
import { compute } from "../internal/public/compute";

runResourceCli({ abstract: providerAbstract({ packageName: name, provider: compute, exportName: "compute", componentApiType: "ComputeComponentApi" }), version });
