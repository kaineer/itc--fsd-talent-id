import classes from "./Check.module.css";
import { FaCheck } from "react-icons/fa";
import clsx from "clsx";
import { getVariationClasses } from "@/shared/lib/classes";

interface Props {
  variation: string;
}

export const Check = ({ variation }: Props) => {
  const className = clsx(classes.icon, getVariationClasses(variation, classes));
  return <FaCheck className={className} />;
};
