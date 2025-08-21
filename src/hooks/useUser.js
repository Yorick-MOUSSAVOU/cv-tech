import { useQuery } from "react-query";
import { toast } from "react-toastify";
import { getUserDetail } from "../api"; // Assurez-vous d'importer getUserDetail depuis le bon emplacement

const useUser = () => {
    const { data, isLoading, isError, refetch } = useQuery(
        "user",
        async () => {
            try {
                const userDetail = await getUserDetail();
                return userDetail;
            } catch (err) {
                if (!err.message.includes("not authenticated")) {
                    toast.err("Something went wrong...."); // Utilisation de toast.error au lieu de toast.err
                }
            }
        }, 
        { refetchOnWindowFocus: false }
    ); 

    return { data, isLoading, isError, refetch };
};

export default useUser;
