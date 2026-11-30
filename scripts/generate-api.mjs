import { mkdir, readFile, writeFile } from 'node:fs/promises';
import openapiTS, { astToString } from 'openapi-typescript';

const source = process.argv[2] ?? 'http://127.0.0.1:8000/openapi.json';
const schema = source.startsWith('http')
  ? await fetch(source).then(async response => {
      if (!response.ok) throw new Error(`OpenAPI: ${response.status}`);
      return response.json();
    })
  : JSON.parse(await readFile(source, 'utf8'));

const signatures = {
  list_chronicles: ['startYear?: number', '{ params: { start_year: startYear } }'],
  get_feed: ['id?: number, next?: boolean', '{ params: { chronicle_id: id, next } }'],
  get_draft: ['', '{}'],
  create_draft: ['form: FormData', '{ data: form }'],
  publish_chronicle: ['id: number, payload: components["schemas"]["PublishChronicleRequest"]', '{ data: payload }'],
  delete_chronicle: ['id: number', '{}'],
  set_like: ['id: number, payload: components["schemas"]["LikeRequest"]', '{ data: payload }'],
};
const methods = Object.entries(schema.paths).flatMap(([path, operations]) =>
  Object.entries(operations).filter(([verb]) => ['get','post','put','delete'].includes(verb)).flatMap(([verb, operation]) => {
    if (!path.startsWith('/api/chronicles') || !operation.operationId) return [];
    const name = Object.keys(signatures).find(key => operation.operationId.startsWith(key + '_'));
    if (!name) throw new Error('Unknown chronicle operation: ' + operation.operationId);
    const [params, config] = signatures[name];
    const response = Object.keys(operation.responses).find(code => code.startsWith('2'));
    const type = response === '204' ? 'void' : `paths["${path}"]["${verb}"]["responses"][${response}]["content"]["application/json"]`;
    const url = path.replace('{chronicle_id}', '${id}');
    const camel = name.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    return [`  ${camel}: (${params}) => http.request<${type}>({ method: '${verb}', url: \`${url}\`, ...${config} }).then(response => response.data),`];
  })
);
if (methods.length !== 7) throw new Error('Expected seven chronicle operations.');
await mkdir('src/api/generated', { recursive: true });
await writeFile('src/api/generated/schema.ts', astToString(await openapiTS(schema)));
await writeFile('src/api/generated/chronicles.ts', `// Generated from FastAPI OpenAPI. Run npm run generate:api.\nimport type { components, paths } from './schema';\nimport { http } from '../http';\n\nexport const chroniclesApi = {\n${methods.join('\n')}\n};\n`);
