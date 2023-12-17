export interface AdsPostInterface {
    _id?: string;
    postId : number;
    uid : string;
    title: string;
    description: string;
    imageUrl?: [];
    price: number;
    location: {};    
    mainCatId: string;    
    subCatId: string;    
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