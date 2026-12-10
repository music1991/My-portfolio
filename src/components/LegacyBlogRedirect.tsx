import { Navigate, useLocation } from "react-router-dom";

/**
 * The journal moved from /blog to /journal. In the app, old links are replaced by the new URL,
 * keeping the open post (?nota=) and the section (#). The server answers the same URLs with a 301.
 */
export const LegacyBlogRedirect: React.FC<{ to: string }> = ({ to }) => {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
};
