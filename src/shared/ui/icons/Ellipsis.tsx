import { getVarious } from "@/shared/hoc";
import type { VariousProps } from "@/shared/hoc/Various";
import classes from "./Ellipsis.module.css";
import { FaEllipsis } from "react-icons/fa6";

type Props = VariousProps;

const EllipsisWrapper = getVarious("icon", classes);

export const Ellipsis = ({ variation, onClick = () => null, ref }: Props) => {
  return (
    <EllipsisWrapper ref={ref} variation={variation} onClick={onClick}>
      <FaEllipsis />
    </EllipsisWrapper>
  );
};
