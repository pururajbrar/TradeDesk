import React from "react";

function Footer() {
  return (
    <footer style={{ backgroundColor: "#231815", color: "#F5EFC6" }}>
      <div className="container border-top mt-5">
        <div className="row mt-5 ">
          <div className="col">
            <img
              src="media/images/logo.svg"
              alt="TradeDesk"
              style={{
                width: "55%",
                maxWidth: "220px",
                background: "#F5EFC6",
                padding: "8px 12px",
                borderRadius: "8px",
                boxSizing: "border-box",
              }}
            />
            <p>&copy; 2010 - 2025, TradeDesk Broking Ltd. All rights reserved.</p>
          </div>
          <div className="col ">
            <p>Company</p>
            <a href="">About</a>
            <br></br>
            <a href="">Products</a>
            <br></br>
            <a href="">Pricing</a>
            <br></br>
            <a href="">Referral programme</a>
            <br></br>
            <a href="">TradeDesk.tech</a>
            <br></br>
            <a href="">Press & media</a>
            <br></br>
            <a href="">TradeDesk Cares (CSR)</a>
            <br></br>
          </div>
          <div className="col">
            <p>Support</p>
            <a href="">Contact us</a>
            <br></br>
            <a href="">Support portal</a>
            <br></br>
            <a href="">TradeDesk blog</a>
            <br></br>
            <a href="">List of charges</a>
            <br></br>
            <a href="">Downloads & resource</a>
            <br></br>
          </div>
          <div className="col">
            <p>Account</p>
            <a href="">Open account</a>
            <br></br>
            <a href="">Fund transfer</a>
            <br></br>
            <a href="">60 day challenge</a>
            <br></br>
          </div>
        </div>
        <div className="mt-5  text-muted" style={{ fontSize: "14px" }}>
          <p>
            TradeDesk Broking Ltd.: Member of NSE, BSE​ &​ MCX – SEBI Registration
            no.: INZ000031633 CDSL/NSDL: Depository services through TradeDesk
            Broking Ltd. – SEBI Registration no.: IN-DP-431-2019 Commodity
            Trading through TradeDesk Commodities Pvt. Ltd. MCX: 46025; SEBI
            Registration no.: INZ000038238 Registered Address: TradeDesk Broking
            Ltd., #153/154, 4th Cross, Dollars Colony, Opp. Clarence Public
            School, J.P Nagar 4th Phase, Bengaluru - 560078, Karnataka, India.
            For any complaints pertaining to securities broking please write to
            &nbsp;<a href="">complaints@tradedesk.com</a>, for DP related to
            &nbsp;<a href="">dp@tradedesk.com</a>. Please ensure you carefully
            read the Risk Disclosure Document as prescribed by SEBI | ICF
          </p>
          <p>
            Procedure to file a complaint on &nbsp;<a href="">SEBI SCORES</a>:
            Register on SCORES portal. Mandatory details for filing complaints
            on SCORES: Name, PAN, Address, Mobile Number, E-mail ID. Benefits:
            Effective Communication, Speedy redressal of the grievances
          </p>
          <p>
            Investments in securities market are subject to market risks; read
            all the related documents carefully before investing.
          </p>
          <p>
            "Prevent unauthorised transactions in your account. Update your
            mobile numbers/email IDs with your stock brokers. Receive
            information of your transactions directly from Exchange on your
            mobile/email at the end of the day. Issued in the interest of
            investors. KYC is one time exercise while dealing in securities
            markets - once KYC is done through a SEBI registered intermediary
            (broker, DP, Mutual Fund etc.), you need not undergo the same
            process again when you approach another intermediary." Dear
            Investor, if you are subscribing to an IPO, there is no need to
            issue a cheque. Please write the Bank account number and sign the
            IPO application form to authorize your bank to make payment in case
            of allotment. In case of non allotment the funds will remain in your
            bank account. As a business we don't give stock tips, and have not
            authorized anyone to trade on behalf of others. If you find anyone
            claiming to be part of TradeDesk and offering such services, please
            &nbsp;<a href="">create a ticket here</a>.
          </p>
        </div>
        <div className="row mt-2 mb-3  text-muted" style={{ fontSize: "14px" }}>
          <div className="col text-center">
            <a href="">NSE</a> &nbsp; &nbsp;
            <a href="">BSE</a> &nbsp; &nbsp;
            <a href="">MCX</a> &nbsp; &nbsp;
            <a href="">Terms & conditions</a> &nbsp; &nbsp;
            <a href="">Policies & procedures</a> &nbsp; &nbsp;
            <a href="">Privacy policy</a> &nbsp; &nbsp;
            <a href="">Disclosure</a> &nbsp; &nbsp;
            <a href="">For investor's attention</a> &nbsp; &nbsp;
            <a href="">Investor charter</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
