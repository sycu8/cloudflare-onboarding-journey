import { t } from '../../data/platform.ts';

export const sites = {
  sgn: t('TP.HCM', 'Ho Chi Minh City'),
  sin: t('Singapore', 'Singapore'),
  fra: t('Frankfurt', 'Frankfurt'),
};
export type Site = keyof typeof sites;
export const siteKeys = Object.keys(sites) as Site[];
export const clients = {
  hanoi: { name: t('Hà Nội', 'Hanoi'), a: ['sgn', 'sin', 'fra'], b: ['sin', 'sgn', 'fra'] },
  jakarta: { name: t('Jakarta', 'Jakarta'), a: ['sin', 'sgn', 'fra'], b: ['sin', 'fra', 'sgn'] },
  paris: { name: t('Paris', 'Paris'), a: ['fra', 'sin', 'sgn'], b: ['fra', 'sgn', 'sin'] },
} as const;
export type City = keyof typeof clients;
export const cities = Object.keys(clients) as City[];
export const address = '192.0.2.80';
export function route(city: City, isp: 'a' | 'b', withdrawn: Site[]) {
  const preference = clients[city][isp];
  return { preference, chosen: preference.find((k) => !withdrawn.includes(k)) };
}

export const workloads = {
  image: {
    name: t('Ảnh sản phẩm', 'Product image'),
    path: 'GET /images/blue.webp',
    origin: t('Kho ảnh', 'Image server'),
    edge: 'CDN',
    label: t('Tỷ lệ yêu cầu có ảnh trong cache', 'Cache hit rate'),
    example: 80,
  },
  api: {
    name: t('API đặt hàng', 'Order API'),
    path: 'POST /orders',
    origin: t('Dịch vụ đơn hàng', 'Order service'),
    edge: 'WAF',
    label: t('Tỷ lệ yêu cầu khớp quy tắc chặn', 'Share matching a block rule'),
    example: 15,
  },
  staff: {
    name: t('Trang nội bộ', 'Internal app'),
    path: 'GET /staff',
    origin: t('Ứng dụng nội bộ', 'Internal app'),
    edge: 'Access',
    label: t('Tỷ lệ yêu cầu bị từ chối theo chính sách', 'Policy denial rate'),
    example: 25,
  },
};
export type Workload = keyof typeof workloads;
export const workloadsList = Object.keys(workloads) as Workload[];
export function compare(total: number, percent: number, enabled: boolean) {
  const handled = enabled ? Math.round((total * percent) / 100) : 0;
  return { before: total, handled, after: total - handled };
}
