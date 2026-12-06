
import { Navigate } from 'react-router-dom';

export default function PublicRoute({children}: { children: React.ReactNode }) {
  if (localStorage.getItem("userToken") != null) {
    return <Navigate to={"/"} />;
  }else{
    return children
  }
}
