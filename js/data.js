/* data.js — snapshot data (Fri 4 Dec 2026, 11:23 AM IST). Static snapshot: prices do not update live. */
var STOCKS=[
["RELIANCE","Reliance Industries",1542,0.42,0.6,"Energy"],["TCS","Tata Consultancy Svcs",3150,1.92,1.5,"IT"],
["HDFCBANK","HDFC Bank",985,0.38,1.1,"Banking"],["INFY","Infosys",1585,2.14,2.9,"IT"],
["ICICIBANK","ICICI Bank",1382,0.61,0.4,"Banking"],["HCLTECH","HCL Technologies",1428,3.59,3.8,"IT"],
["BHARTIARTL","Bharti Airtel",2018,0.52,0.4,"Telecom"],["SBIN","State Bank of India",968,0.87,1.6,"Banking"],
["ITC","ITC",406,-0.18,3.5,"FMCG"],["LT","Larsen & Toubro",4052,0.74,0.9,"Infra"],
["KOTAKBANK","Kotak Mahindra Bank",2184,0.29,0.1,"Banking"],["AXISBANK","Axis Bank",1222,0.93,0.2,"Banking"],
["HINDUNILVR","Hindustan Unilever",2422,-0.12,1.8,"FMCG"],["BAJFINANCE","Bajaj Finance",986,1.18,0.4,"Finance"],
["MARUTI","Maruti Suzuki",16248,0.44,0.8,"Auto"],["SUNPHARMA","Sun Pharma",1782,0.57,0.9,"Pharma"],
["TITAN","Titan Company",3752,0.48,0.3,"Consumer"],["ULTRACEMCO","UltraTech Cement",11852,0.31,0.6,"Cement"],
["NTPC","NTPC",326,-0.46,2.4,"Power"],["ONGC","Oil & Natural Gas",246,-0.68,5.0,"Energy"],
["M&M","Mahindra & Mahindra",3652,1.46,0.7,"Auto"],["POWERGRID","Power Grid Corp",276,-0.36,3.3,"Power"],
["TATAMOTORS","Tata Motors",694,-0.82,0.4,"Auto"],["JSWSTEEL","JSW Steel",1122,1.02,0.3,"Metals"],
["ADANIENT","Adani Enterprises",2252,-0.77,0.1,"Conglomerate"],["ADANIPORTS","Adani Ports & SEZ",1422,0.63,0.5,"Infra"],
["COALINDIA","Coal India",386,-0.58,6.8,"Energy"],["BEL","Bharat Electronics",396,1.81,0.6,"Defence"],
["TECHM","Tech Mahindra",922.30,2.94,3.4,"IT"],["WIPRO","Wipro",256,1.58,2.4,"IT"],
["HINDALCO","Hindalco Industries",796,1.37,0.5,"Metals"],["GRASIM","Grasim Industries",2852,0.21,0.7,"Cement"],
["CIPLA","Cipla",1522,-0.24,1.0,"Pharma"],["DRREDDY","Dr Reddy's Labs",1282,0.39,0.7,"Pharma"],
["EICHERMOT","Eicher Motors",6852,0.88,0.5,"Auto"],["HEROMOTOCO","Hero MotoCorp",5652,-0.31,2.8,"Auto"],
["BAJAJ-AUTO","Bajaj Auto",9052,0.27,1.5,"Auto"],["BAJAJFINSV","Bajaj Finserv",1982,0.69,0.3,"Finance"],
["SHRIRAMFIN","Shriram Finance",899.40,-1.85,0.5,"Finance"],["APOLLOHOSP","Apollo Hospitals",6952,1.08,0.3,"Healthcare"],
["ASIANPAINT","Asian Paints",2382,-0.42,1.0,"Consumer"],["NESTLEIND","Nestle India",1282,-0.28,1.1,"FMCG"],
["TATACONSUM","Tata Consumer",1142,-0.19,0.7,"FMCG"],["BRITANNIA","Britannia Industries",5852,0.14,1.2,"FMCG"],
["TRENT","Trent",4452,-1.28,0.1,"Retail"],["ETERNAL","Eternal (Zomato)",306,-1.12,0,"Consumer Tech"],
["INDIGO","InterGlobe Aviation",5852,-0.91,0,"Aviation"],["JIOFIN","Jio Financial Svcs",306,0.83,0.2,"Finance"],
["HDFCLIFE","HDFC Life Insurance",762,0.35,0.4,"Insurance"],["SBILIFE","SBI Life Insurance",1852,0.41,0.3,"Insurance"]];
var EXTRA=[["IOC","Indian Oil Corp (IOCL)",164.85,0.44,7.0,"Energy"]];
var ALL=STOCKS.concat(EXTRA);
function fmt(n){return "₹"+Math.round(n).toLocaleString("en-IN");}
function priceOf(sym){for(var i=0;i<ALL.length;i++)if(ALL[i][0]===sym)return ALL[i][2];return 0;}
