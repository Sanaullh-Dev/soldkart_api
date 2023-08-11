export interface AdsPost {
    _id?: string;
    uid : string;
    title: string;
    description: string;
    imageUrl: [];
    price: string;
    location: {};    
    mainCat: string;    
    subMainCat: string;    
    brandId: string;
    additionalDetails: {};
    isActive: Boolean;
}