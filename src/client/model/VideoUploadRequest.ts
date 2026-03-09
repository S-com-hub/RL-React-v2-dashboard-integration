export interface VideoUploadRequest {
  product_id: number;
  product_video: {
    url: string;
    discription?: any;
    thumbnail_url?: string;
    duration?: number;
  }[];
}
