
import type { JsonSchema } from './responseSchema.service';

export interface DiscoveredSourceFile {
  absolutePath: string;
  relativePath: string;
  extension: string;
}

export interface DiscoveredRoute {
  method: string;
  path: string;
  routeFile: string;
  responseSchema?: JsonSchema | null;
  statusCode?: number | null;
}

export interface RepositoryAnalysisResult {
  filesDiscovered: number;
  routesDiscovered: number;
  routes: DiscoveredRoute[];
}
