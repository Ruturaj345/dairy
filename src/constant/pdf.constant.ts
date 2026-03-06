export const PDF_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
body {
    font-family: Arial, sans-serif;
    background: #f4f4f4;
    padding: 20px;
}

.container {
    width: 700px;
    margin: auto;
    background: white;
    border-radius: 10px;
    padding: 25px;
}

.header {
    display: flex;
    justify-content: space-between;
}

.logo {
    font-size: 40px;
    font-weight: bold;
}

.title {
    text-align: right;
    font-size: 14px;
}

.paybox {
    background: #dcf7e0;
    padding: 20px;
    border-radius: 10px;
    margin: 20px 0;
}

.row {
    display: flex;
    justify-content: space-between;
    margin-top: 10px;
}

.section-title {
    font-weight: bold;
    margin: 10px 0 5px;
}

.table-row {
    display: flex;
    justify-content: space-between;
    padding: 5px 0;
    border-bottom: 1px solid #ddd;
}

.footer {
    text-align: center;
    margin-top: 20px;
    color: #777;
    font-size: 12px;
}
</style>
</head>
<body>

<div class="container">

    <div class="header">
        <div class="logo">{{company}}</div>
        <div class="title">
            <strong>Payslip for The Month</strong><br>
            {{month}}
        </div>
    </div>

    <div class="row">
        <div>
            <div>Employee Name: <strong>{{name}}</strong></div>
            <div>Employee ID: {{employeeId}}</div>
            <div>Designation: {{designation}}</div>
            <div>Date of Joining: {{doj}}</div>
            <div>Pay Period: {{period}}</div>
            <div>Pay Date: {{payDate}}</div>
        </div>

        <div class="paybox">
            <h2>₹ {{netPay}}</h2>
            Employee Net Pay
            <div class="row">
                <div>Paid Days: <strong>{{paidDays}}</strong></div>
                <div>CTC (Monthly): <strong>₹ {{ctc}}</strong></div>
            </div>
        </div>
    </div>

    <div class="row">
        <div style="width: 48%;">
            <div class="section-title">Earnings</div>
            <div class="table-row"><span>Basic Salary</span><span>₹ {{basic}}</span></div>
            <div class="table-row"><span>% Test</span><span>₹ {{test}}</span></div>
            <div class="table-row"><strong>Gross Earnings</strong><strong>₹ {{gross}}</strong></div>
        </div>

        <div style="width: 48%;">
            <div class="section-title">Deductions</div>
            <div class="table-row"><span>Gross Deductions</span><span>₹ {{deduction}}</span></div>
        </div>
    </div>

    <div class="paybox" style="background:#fff7e0; border:1px solid #ddd;">
        <strong>TOTAL NET PAYABLE</strong>
        <span style="float:right; font-weight:bold;">₹ {{netPay}}</span>
        <br><small>Gross Earnings - Total Deductions</small><br>
        <small>Amount in Words: {{amountWords}}</small>
    </div>

    <div class="footer">-- This is a system-generated document. --</div>
</div>

</body>
</html>
`;
