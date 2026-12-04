import login_bg from "./login_bg.jpeg";
import logo from "./logo.png";
import {Coins, FunnelPlus, LayoutDashboard, List, PiggyBank, Repeat, Settings, Wallet} from "lucide-react";

export const assets = {
    logo,
    login_bg,
}

export const SIDE_BAR_DATA = [
    {
        id: "01",
        label: "Dashboard",
        icon: LayoutDashboard,
        path: "/dashboard",
    },
    {
        id: "02",
        label: "Category",
        icon: List,
        path: "/category",
    },
    {
        id: "03",
        label: "Income",
        icon: Wallet,
        path: "/income",
    },
    {
        id: "04",
        label: "Expense",
        icon: Coins,
        path: "/expense",
    },
    {
        id: "05",
        label: "Filter",
        icon: FunnelPlus,
        path: "/filter",
    },
    {
        id: "06",
        label: "Budgets",
        icon: PiggyBank,
        path: "/budgets",
    },
    {
        id: "07",
        label: "Settings",
        icon: Settings,
        path: "/settings",
    },
    {
        id: "08",
        label: "Recurring",
        icon: Repeat,
        path: "/recurring",
    },
];