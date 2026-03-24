import { getVarious, type VariousProps } from "@/shared/hoc/Various";
import classes from "./Plus.module.css";
import { FaPlus } from "react-icons/fa6";

type Props = VariousProps;

const PlusWrapper = getVarious("plus", classes);

export const Plus = ({ variation = "", onClick = () => null }: Props) => {
  return (
    <PlusWrapper variation={variation} onClick={onClick}>
      <FaPlus />
    </PlusWrapper>
  );
};
