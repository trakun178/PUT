import { api } from '@/lib/auth-api';

export interface PostDto {
  id: string;
  text: string;
  images: string[];
  archivedAt: string | null;
  createdAt: string;
}
export type PostScope = 'main' | 'mine' | 'archive';

export function apiListPosts(scope: PostScope): Promise<PostDto[]> {
  return api.get<PostDto[]>(`/posts?scope=${scope}`);
}
export function apiCreatePost(input: { text: string; images: string[] }): Promise<PostDto> {
  return api.post<PostDto>('/posts', input);
}
export function apiArchivePost(id: string, archived: boolean): Promise<PostDto> {
  return api.post<PostDto>(
    `/posts/${encodeURIComponent(id)}/${archived ? 'archive' : 'unarchive'}`,
    {},
  );
}
export function apiDeletePost(id: string): Promise<{ deleted: true }> {
  return api.post<{ deleted: true }>(`/posts/${encodeURIComponent(id)}/delete`, {});
}
