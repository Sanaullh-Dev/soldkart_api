export interface AdsPost {
    _id?: string;
    uid: string;
    title: string;
    description: string;
    postImages: [];
    price: string;
    location: string;    
    mainCat: string;    
    subMainCat: string;    
    brandId: string;
    additional: {};
    isActive: Boolean;
}