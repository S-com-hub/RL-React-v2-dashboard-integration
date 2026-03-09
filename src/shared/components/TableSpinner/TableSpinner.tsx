import Spinner from "react-bootstrap/Spinner";
interface TableSpinnerProps { }

const TableSpinner: React.FunctionComponent<TableSpinnerProps> = () => {
  return (
   <div className="col-12">
      <div className="lds-facebook">
        <div></div>
        <div></div>
        <div></div>
      </div>
    </div>
);
};

export default TableSpinner;
