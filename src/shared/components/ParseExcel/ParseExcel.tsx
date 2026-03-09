import React, { Component } from 'react'

interface ParseExcelProps {

}

const ParseExcel: React.FunctionComponent<ParseExcelProps> = () => {
    return (<>
        <input
            type="file"
            id="parse_excel"
            name="parse_excel"
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
        />
    </>);
}

export default ParseExcel;