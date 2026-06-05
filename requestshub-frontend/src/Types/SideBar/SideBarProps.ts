import { Dispatch, SetStateAction } from "react";

export type SideBarProps= {
  isSidebarOpen: boolean;
  setIsSidebarOpen: Dispatch<SetStateAction<boolean>>;
 
}