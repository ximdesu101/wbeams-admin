import { useLocation, useNavigate } from "react-router-dom";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger
} from "@/components/ui/tabs";
import {
    BellElectric,
    UserRoundCog,
    UsersRound
} from "lucide-react";
import Alert from "./alerts/Alert";
import Operator from "./operators/Operator";
import User from "./users/User";

const Analytics = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const currentTab = location.pathname.split("/").pop();

    const activeTab =
        currentTab === "operators"
            ? "operator"
            : currentTab === "users"
                ? "user"
                : "alert";

    return (
        <Tabs
            value={activeTab}
            onValueChange={(value) => {
                if (value === "alert") {
                    navigate("/report-analytics/alerts");
                }

                if (value === "operator") {
                    navigate("/report-analytics/operators");
                }

                if (value === "user") {
                    navigate("/report-analytics/users");
                }
            }}
        >
            <TabsList className="w-full">
                <TabsTrigger value="alert">
                    <BellElectric />
                    Alert Reports
                </TabsTrigger>

                <TabsTrigger value="operator">
                    <UserRoundCog />
                    Operator Reports
                </TabsTrigger>

                <TabsTrigger value="user">
                    <UsersRound />
                    Recipient Reports
                </TabsTrigger>
            </TabsList>

            <TabsContent value="alert">
                <Alert />
            </TabsContent>

            <TabsContent value="operator">
                <Operator />
            </TabsContent>

            <TabsContent value="user">
                <User />
            </TabsContent>
        </Tabs>
    );
}

export default Analytics;