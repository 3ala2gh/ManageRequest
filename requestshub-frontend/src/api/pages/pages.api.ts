import { api } from '../../config/axios.config';

export type PageDto = {
    id: number;
    name: string;
};

export type ClientPagesResponseDto = {
    pages: PageDto[];
};

export const getPages = async () => {
  const res = await api.get("/pages/all-pages", {
    withCredentials: true,
  });
 

    return res.data as PageDto[];
};

export const getClientPages = async () => {
    const res = await api.get('/pages/client-pages', {
        withCredentials: true,
    });

    return res.data as ClientPagesResponseDto;
};
