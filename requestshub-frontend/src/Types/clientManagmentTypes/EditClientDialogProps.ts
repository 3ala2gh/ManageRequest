import { user } from "../clientType";

export type EditClientDialogProps= {
    editDialogFlag: boolean;
    setEditDialogFlag: React.Dispatch<React.SetStateAction<boolean>>;
    clinetId: number | null;
    clients: user[]
    
}