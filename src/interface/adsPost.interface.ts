export interface AdsPostInterface {
    _id?: string;
    uid : string;
    title: string;
    description: string;
    imageUrl?: [];
    price: string;
    location: {};    
    mainCat: string;    
    subMainCat: string;    
    brandId?: string;
    additionalDetails: {};
    isActive: Boolean;
    isSoldOut: Boolean;
    isDeleted: Boolean;
    likes: [
        { uid : string }
    ],
    views: [
        { uid : string }
    ],
}