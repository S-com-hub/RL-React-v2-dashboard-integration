import React, { forwardRef, useEffect, useState } from 'react'
import { styled } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { Box, Stack, Typography, Card, CardContent, Button } from '@mui/material';
import { Col, Row } from 'react-bootstrap';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import OrderService from '../../../api/order.service';
import { dataFormate } from '../../../utils/DateFormat';
import { useNavigate } from 'react-router-dom';
import { pdf } from '@react-pdf/renderer';
import InvoicePDF from './InvoicePdf'; 

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        color: theme.palette.grey,
        fontSize: 20,
    },
    [`&.${tableCellClasses.body}`]: {
        fontSize: 12,
    },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {

    },
    // hide last border
    '&:last-child td, &:last-child th': {

    },
}));

interface OrderInfo {
    title: string;
    listing: any;
    id: string;
}

const OrderInfo = forwardRef<HTMLDivElement, OrderInfo>(({ title, listing, id }, ref) => {
    const [value, setValue] = React.useState('1');
    const [orders, setOrders] = useState([]);
    const [orderTotal, setOrderTotal] = useState();
    const [payment, setPayments] = useState()
    const [balance, setBalance] = useState()
    const [isGenerating, setIsGenerating] = useState(false);
    const navigate = useNavigate();
    
    const handleChange = (event: React.SyntheticEvent, newValue: string) => {
        setValue(newValue);
    };
    
    useEffect(() => {
        const fetchData = async () => {
            const response = await OrderService.getOrderDetails(id);
            setOrders(response.data.data);
        };
        fetchData();
    }, []);

    useEffect(() => {
        setOrderTotal(orders.reduce((sum, order) => sum + Number(order.total), 0));
        const paymentsTotal = orders.filter(order => order.payment_transaction_id !== "" && order.payment_transaction_id !== null).reduce((sum, order) => sum + Number(order.total), 0);
        const balanceTotal = orders.filter(order => order.payment_transaction_id === "" || order.payment_transaction_id === null).reduce((sum, order) => sum + Number(order.total), 0);
        setPayments(paymentsTotal);
        setBalance(balanceTotal);
    }, [orders]);

    const downloadPdfDocument = async () => {
        setIsGenerating(true);
        try {
           
            const doc = (
                <InvoicePDF 
                    listing={listing} 
                    orders={orders} 
                    payment={payment} 
                    balance={balance} 
                    total={orderTotal} 
                />
            );
            
            const asPdf = pdf(doc);
            const blob = await asPdf.toBlob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Invoice_${listing.id}.pdf`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error generating PDF:', error);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="accordion mb-3 rocket-ListAccordion add-extra-class" id="accordionExample" ref={ref}>
            <h2 className="accordion-header" id="headingOne">
                <button className="accordion-button btn btn-sm " type="button" style={{ backgroundColor: '#e8f5ff' }}>
                    <span>
                        {title}
                    </span>
                </button>
            </h2>
            <div className="accordion-item">
                <div className="accordion-collapse" aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                    <div className="accordion-body ">
                        <Row>
                            <Col md={8}>
                                <Box className="ServicesType Transcation mt-3 " sx={{ marginBottom: '-2px' }}>
                                    <Box className="TranscationInner" sx={{ width: '80%', typography: 'body1' }}>
                                        <TabContext value={value}>
                                            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                                <TabList onChange={handleChange} aria-label="lab API tabs example">
                                                    {orders && orders.map((order, index) => (
                                                        <Tab key={index} label={dataFormate(order.created_ts)} value={`${index + 1}`} />
                                                    ))}
                                                </TabList>
                                            </Box>
                                            {orders && orders.map((order, index) => (
                                                <TabPanel value={`${index + 1}`} className='ordertable'>
                                                    <Row>
                                                        <Col>
                                                            <TableContainer component={Paper} className='tableDesign'>
                                                                <Table sx={{ minWidth: 300 }} aria-label="customized table">
                                                                    <TableHead>
                                                                        <TableRow>
                                                                            <StyledTableCell >Service/Product</StyledTableCell>
                                                                            <StyledTableCell >Qty.</StyledTableCell>
                                                                            <StyledTableCell >Price</StyledTableCell>
                                                                            <StyledTableCell >Total</StyledTableCell>
                                                                        </TableRow>
                                                                    </TableHead>
                                                                    <TableBody>
                                                                        {order && order?.orderItems.length > 0 && order.orderItems.map((item, ind) => (
                                                                            <StyledTableRow key={ind}>
                                                                                <StyledTableCell>{item?.description}</StyledTableCell>
                                                                                <StyledTableCell>1</StyledTableCell>
                                                                                <StyledTableCell>{item.price < 0 ? `-$${Math.abs(item.price)}` : `$${item.price}`}</StyledTableCell>
                                                                                <StyledTableCell>{item.price < 0 ? `-$${Math.abs(item.price)}` : `$${item.price}`}</StyledTableCell>
                                                                            </StyledTableRow>
                                                                        ))}
                                                                        <StyledTableRow key="sub-total">
                                                                            <StyledTableCell colSpan={3} align='right'><strong>Subtotal :</strong></StyledTableCell>
                                                                            <StyledTableCell><strong>${order.total}</strong></StyledTableCell>
                                                                        </StyledTableRow>
                                                                    </TableBody>
                                                                </Table>
                                                            </TableContainer>
                                                        </Col>
                                                    </Row>
                                                </TabPanel>
                                            ))}
                                        </TabContext>
                                    </Box>
                                </Box>
                            </Col>
                            <Col md={4}>
                                <Row>
                                   <Col md="12">
                                   <Box className="buttonlistbox listtabbox">
                                    <Button 
                                        className='mb-4 PrintPaid' 
                                        onClick={downloadPdfDocument} 
                                        variant="contained" 
                                        color="primary"
                                        disabled={isGenerating}
                                    >
                                        {isGenerating ? 'Generating PDF...' : 'Print Paid Invoice/Receipt'}
                                    </Button>
                                   </Box>

                                    <Card className='mb-5'>
                                        <CardContent style={{ textAlign: 'center', padding: '10px 0px' }}>
                                            <Typography variant="h5" gutterBottom>Billing Status :  <strong>{listing?.billing_status}</strong></Typography>
                                        </CardContent>
                                    </Card>

                                    <Card className='mb-5'>
                                        <CardContent style={{ textAlign: 'center', padding: '10px 0px' }}>
                                            <Typography variant="h5" gutterBottom >Order Total :  <strong>${orderTotal}</strong></Typography>
                                        </CardContent>
                                    </Card>

                                    <Card className='mb-5'>
                                        <CardContent style={{ textAlign: 'center', padding: '10px 0px' }}>
                                            <Typography variant="h5" gutterBottom >Payments :  <strong>${payment}</strong></Typography>
                                        </CardContent>
                                    </Card>

                                    <Card className='mb-5'>
                                        <CardContent style={{ textAlign: 'center', padding: '10px 0px' }}>
                                            <Typography variant="h5" gutterBottom >Balance:  <strong>${balance}</strong></Typography>
                                        </CardContent>
                                    </Card>
                                   </Col>
                                </Row>
                            </Col>
                        </Row>
                    </div>
                </div>
            </div>
        </div>
    )
})

OrderInfo.defaultProps = {
    title: '',
    listing: [],
    id: ''
};

export default OrderInfo;