import { data } from "react-router";
import { NotFound } from "../components/not-found";
import { pageMeta } from "../site";

export function loader() {
  return data(null, { status: 404 });
}

export function meta() {
  return pageMeta({ title: "Page not found · Sac Herd", description: "There is nothing at this address.", path: "/404", noindex: true });
}

export default NotFound;
