import { useSelector } from "react-redux";

const useAuth = () => {
  const token = useSelector((state) => state.auth?.token);
  const userId = useSelector((state) => state.auth?.user?._id);

  return { token, userId };
};

export default useAuth;
