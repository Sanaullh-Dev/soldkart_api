export class CommonFunction {

    public fillDataInList(list: Array<any>, mainList: Array<any>) {
        for (const item of list) {
            const existingIndex = mainList.findIndex(
                (i) => i._id.toString() === item._id.toString()
            );
            existingIndex === -1 && mainList.push(item);
            if(mainList.length >= 4) break;            
        }        
    }
}