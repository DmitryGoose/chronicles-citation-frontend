// Generated from FastAPI OpenAPI. Run npm run generate:api.
import type { components, paths } from './schema';
import { http } from '../http';

export const chroniclesApi = {
  listChronicles: (startYear?: number) => http.request<paths["/api/chronicles"]["get"]["responses"][200]["content"]["application/json"]>({ method: 'get', url: `/api/chronicles`, ...{ params: { start_year: startYear } } }).then(response => response.data),
  createDraft: (form: FormData) => http.request<paths["/api/chronicles"]["post"]["responses"][201]["content"]["application/json"]>({ method: 'post', url: `/api/chronicles`, ...{ data: form } }).then(response => response.data),
  getDraft: () => http.request<paths["/api/chronicles/draft"]["get"]["responses"][200]["content"]["application/json"]>({ method: 'get', url: `/api/chronicles/draft`, ...{} }).then(response => response.data),
  publishChronicle: (id: number, payload: components["schemas"]["PublishChronicleRequest"]) => http.request<paths["/api/chronicles/{chronicle_id}/publish"]["put"]["responses"][200]["content"]["application/json"]>({ method: 'put', url: `/api/chronicles/${id}/publish`, ...{ data: payload } }).then(response => response.data),
  getFeed: (id?: number, next?: boolean) => http.request<paths["/api/chronicles/feed"]["get"]["responses"][200]["content"]["application/json"]>({ method: 'get', url: `/api/chronicles/feed`, ...{ params: { chronicle_id: id, next } } }).then(response => response.data),
  setLike: (id: number, payload: components["schemas"]["LikeRequest"]) => http.request<paths["/api/chronicles/{chronicle_id}/like"]["post"]["responses"][200]["content"]["application/json"]>({ method: 'post', url: `/api/chronicles/${id}/like`, ...{ data: payload } }).then(response => response.data),
  deleteChronicle: (id: number) => http.request<void>({ method: 'delete', url: `/api/chronicles/${id}`, ...{} }).then(response => response.data),
};
