import React from "react"
import { ButtonGroup } from "react-bootstrap"
import { PencilSquare, TrashFill } from "react-bootstrap-icons"
import CustomButton from "../../Button/CustomButton"
const ActionBarCell = ({
    value: initialValue,
    row: { index },
    column: { id },
    updateMyData, // This is a custom function that we supplied to our table instance
}) => {
    // We need to keep and update the state of the cell normally
    const [value, setValue] = React.useState(initialValue)
    const onChange = e => {
        setValue(e.target.value)
    }
    // We'll only update the external data when the input is blurred
    const onBlur = () => {
        updateMyData(index, id, value)
    }
    // If the initialValue is changed external, sync it up with our state
    React.useEffect(() => {
        setValue(initialValue)
    }, [initialValue])
    return <span className="text-muted">
        <ButtonGroup>
            <CustomButton icon={<PencilSquare />}></CustomButton>
            <CustomButton icon={<TrashFill />}></CustomButton>
        </ButtonGroup>
        {/* $&nbsp;<span>{cellValue}</span> */}
    </span>
}
export default ActionBarCell