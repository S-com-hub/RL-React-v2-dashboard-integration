import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import Logo from "../../../assets/img/logo.png";
import { dataFormate } from '../../../utils/DateFormat';
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 30,
    fontFamily: 'Helvetica',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  logo: {
    width: 150,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 9,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    marginVertical: 10,
  },
  infoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  infoBlock: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: 'extrabold',
    marginBottom: 4,
  },
  value: {
    fontSize: 11,
    marginBottom: 2,
  },
  table: {
    display: 'flex',
    width: 'auto',
    marginBottom: 20,
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableHeader: {
    backgroundColor: '#F5F5F5',
  },
  tableCol: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 5,
  },
  tableCell: {
    fontSize: 12,
    padding: 5,
  },
  summary: {
    marginLeft: 'auto',
    width: 120,
    marginTop: 20,
    gap: 0,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 0,
    paddingTop: 6,
    paddingBottom: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
  },
  summaryLabel: {
    fontSize: 12,
  },
  summaryValue: {
    fontSize: 14,
  },
  bold: {
    fontWeight: 'bold',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    textAlign: 'center',
    paddingTop: 16,
  },
  footerTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  footerText: {
    fontSize: 12,
  },
});

const InvoicePDF = ({ listing, orders, payment, balance, total }) => {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Image src={Logo}  style={{ width: styles.logo.width}} />
            <Text style={styles.subtitle}>1-855-RKT-PICS (1-855-758-7427)</Text>
          </View>
          <View>
            <Text style={[styles.title, { fontSize: 20 }]}>Receipt</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoSection}>
          <View style={styles.infoBlock}>
            <Text style={styles.label}>BILL TO</Text>
            <Text style={styles.value}>{listing.customer_name}</Text>
            <Text style={styles.value}>{listing.customer_phone}</Text>
          </View>
          
          <View style={styles.infoBlock}>
            <Text style={styles.label}>DATE</Text>
            <Text style={styles.value}>{dataFormate(orders[0]?.created_ts)}</Text>
            <Text style={[styles.label, { marginTop: 5 }]}>TRANSACTION#</Text>
            <Text style={styles.value}>{orders[0]?.payment_transaction_id || 'N/A'}</Text>
          </View>
          
          <View style={styles.infoBlock}>
            <Text style={styles.label}>SERVICE LOCATION</Text>
            <Text style={styles.value}>{listing?.address}</Text>
            <Text style={styles.value}>
              {listing?.city}, {listing?.state} {listing?.zip_code}
            </Text>
          </View>
        </View>

        <View style={[styles.table, { marginBottom: 10 }]}>
          <View style={[styles.tableRow, styles.tableHeader]}>
            <View style={[styles.tableCol, { width: '30%' }]}>
              <Text style={[styles.tableCell, styles.bold]}>ORDER#</Text>
            </View>
            <View style={[styles.tableCol, { width: '40%' }]}>
              <Text style={[styles.tableCell, styles.bold]}>ORDER DATE</Text>
            </View>
            <View style={[styles.tableCol, { width: '30%' }]}>
              <Text style={[styles.tableCell, styles.bold]}>SQUARE FEET</Text>
            </View>
          </View>
          <View style={styles.tableRow}>
            <View style={[styles.tableCol, { width: '30%' }]}>
              <Text style={styles.tableCell}>{orders[0]?.id}</Text>
            </View>
            <View style={[styles.tableCol, { width: '40%' }]}>
              <Text style={styles.tableCell}>{dataFormate(orders[0]?.created_ts)}</Text>
            </View>
            <View style={[styles.tableCol, { width: '30%' }]}>
              <Text style={styles.tableCell}>{listing?.square_footage || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* Job Charges Table */}
        <View style={styles.table}>
          <View style={[styles.tableRow, styles.tableHeader]}>
            <View style={[styles.tableCol, { width: '50%' }]}>
              <Text style={[styles.tableCell, styles.bold]}>Job Charges</Text>
            </View>
            <View style={[styles.tableCol, { width: '15%' }]}>
              <Text style={[styles.tableCell, styles.bold]}>Qty</Text>
            </View>
            <View style={[styles.tableCol, { width: '15%' }]}>
              <Text style={[styles.tableCell, styles.bold]}>Rate</Text>
            </View>
            <View style={[styles.tableCol, { width: '20%' }]}>
              <Text style={[styles.tableCell, styles.bold]}>Total</Text>
            </View>
          </View>
          
          {orders.map((order, orderIndex) => (
            order?.orderItems?.length > 0 && order.orderItems.map((item, itemIndex) => (
              <View key={`${orderIndex}-${itemIndex}`} style={styles.tableRow}>
                <View style={[styles.tableCol, { width: '50%' }]}>
                  <Text style={styles.tableCell}>{item.description}</Text>
                </View>
                <View style={[styles.tableCol, { width: '15%' }]}>
                  <Text style={styles.tableCell}>1</Text>
                </View>
                <View style={[styles.tableCol, { width: '15%' }]}>
                  <Text style={styles.tableCell}>
                    {item.price > 0 ? `$${item.price}` : '-'}
                  </Text>
                </View>
                <View style={[styles.tableCol, { width: '20%' }]}>
                  <Text style={styles.tableCell}>
                    {item.price > 0 ? `$${item.price}` : ''}
                  </Text>
                </View>
              </View>
            ))
          ))}
        </View>

        {/* Summary */}
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal :</Text>
            <Text style={styles.summaryValue}>${total}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, styles.bold]}>Invoice Total :</Text>
            <Text style={[styles.summaryValue, styles.bold]}>${total}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Payments :</Text>
            <Text style={styles.summaryValue}>${payment}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, styles.bold]}>Balance :</Text>
            <Text style={[styles.summaryValue, styles.bold]}>${balance}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerTitle}>CUSTOMER MESSAGE</Text>
          <Text style={styles.footerText}>
            For any questions, contact our office at 1-855-RKT-PICS (1-855-758-7427).
          </Text>
          <Text style={styles.footerText}>
            We appreciate you and your business!
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default InvoicePDF;