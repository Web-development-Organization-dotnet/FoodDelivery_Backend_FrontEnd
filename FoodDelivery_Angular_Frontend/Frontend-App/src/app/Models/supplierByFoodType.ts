export class supplierByFoodTypeModel {
    supplier_id: number;
    supplier_name: string;
    supplier_status: string;
    image: string;
    food_type: string;



    constructor() {
        this.supplier_name = '';
        this.supplier_status = '';
        this.supplier_id = 0;
        this.image = '';
        this.food_type = '';

    }
}
