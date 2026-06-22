// Employee data from HR system
export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  mobile?: string | number;
  hiringManager?: string;
}

export const EMPLOYEES: Employee[] = [
  {
    "id": "2001AA02",
    "name": "Prashant Gupta",
    "email": "prashant@anveshan.farm",
    "role": "Online Operations",
    "department": "Online Operations",
    "mobile": "9303799951",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2006AA01",
    "name": "Kuldeep Parewa",
    "email": "kuldeep@anveshan.farm",
    "role": "Founders",
    "department": "Founders",
    "mobile": "9678477088",
    "hiringManager": ""
  },
  {
    "id": "2008AA02",
    "name": "Aayushi Khandelwal",
    "email": "aayushi@anveshan.farm",
    "role": "Founders",
    "department": "Founders",
    "mobile": "7896890900",
    "hiringManager": ""
  },
  {
    "id": "2109AA02",
    "name": "Debashish Sahoo",
    "email": "debashish@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": "8448878460",
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "2510AA03",
    "name": "Kriti Sharma",
    "email": "kriti@anveshan.farm",
    "role": "Online Sales",
    "department": "Online Sales",
    "mobile": "8120165527",
    "hiringManager": "Nagasai Syam Sunder Vinnakota"
  },
  {
    "id": "2502AA04",
    "name": "Shubhda Vyas",
    "email": "shubhda@anveshan.farm",
    "role": "Marketing",
    "department": "Marketing",
    "mobile": "9870547538",
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "2001AA01",
    "name": "Akhil Kansal",
    "email": "akhil@anveshan.farm",
    "role": "Founders",
    "department": "Founders",
    "mobile": "8399968456",
    "hiringManager": ""
  },
  {
    "id": "2111AA02",
    "name": "Poornima Saraswat",
    "email": "poornima@anveshan.farm",
    "role": "Quality & NPD",
    "department": "Quality & NPD",
    "mobile": "9910535145",
    "hiringManager": "Poornima Saraswat"
  },
  {
    "id": "2011AA01",
    "name": "Nagasai Syam Sunder Vinnakota",
    "email": "sai@anveshan.farm",
    "role": "Online Sales",
    "department": "Online Sales",
    "mobile": "9632264927",
    "hiringManager": "Nagasai Syam Sunder Vinnakota"
  },
  {
    "id": "2205AA07",
    "name": "Vaibhav .",
    "email": "vaibhav@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": "7369067993",
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "2105AA05",
    "name": "Shriram ",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": "7827750716",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2206AA02",
    "name": "Charan Singh",
    "email": "charan@anveshan.farm",
    "role": "Manufacturing",
    "department": "Manufacturing",
    "mobile": "9530006655",
    "hiringManager": "Charan Singh"
  },
  {
    "id": "2111AA01",
    "name": "Jairam ",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": "7217260801",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2105AA04",
    "name": "Vishal Babu",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": "7827760084",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2110AA01",
    "name": "Sunil ",
    "email": "",
    "role": "Products",
    "department": "Products",
    "mobile": "9871939744",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2207AA02",
    "name": "Jasmeet Singh",
    "email": "jasmeet@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": "8448125699",
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "2207AA06",
    "name": "Neeraj Kumar",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": 7017858520,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2508AA08",
    "name": "Anuj Mishra",
    "email": "anuj@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": "9795622293",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2303AA10",
    "name": "Sheelu X",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": "9202899953",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2305AA14",
    "name": "Ravikant Gupta",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": "7017281112",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2305AA15",
    "name": "Shivam Kumar",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": "8273259500",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2306AA03",
    "name": "Deepak Pundir",
    "email": "deepak@anveshan.farm",
    "role": "Products",
    "department": "Products",
    "mobile": "8449348654",
    "hiringManager": "Charan Singh"
  },
  {
    "id": "2306AA02",
    "name": "Sandip Das",
    "email": "sandip@anveshan.farm",
    "role": "Quality & NPD",
    "department": "Quality & NPD",
    "mobile": "09382101449",
    "hiringManager": "Poornima Saraswat"
  },
  {
    "id": "2311AA17",
    "name": "Suyash Gupta",
    "email": "suyash@anveshan.farm",
    "role": "Legal",
    "department": "Legal",
    "mobile": "8269710270",
    "hiringManager": "Suyash Gupta"
  },
  {
    "id": "2310AA09",
    "name": "Vikramraj ",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": 9027715428,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2310AA11",
    "name": "Rishi ",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": 8171332044,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2310AA13",
    "name": "Paras Dagar",
    "email": "paras@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": 9599669708,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2310AA10",
    "name": "Sanjay ",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": 9315435095,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2310AA17",
    "name": "Sunil Jadhav",
    "email": "sunilj@anveshan.farm",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": 9819472304,
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2401AA03",
    "name": "Raju Mahavar",
    "email": "raju@anveshan.farm",
    "role": "Online Operations",
    "department": "Online Operations",
    "mobile": "9990961599",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2402AA02",
    "name": "Barkha Chauhan",
    "email": "barkha@anveshan.farm",
    "role": "HR",
    "department": "HR",
    "mobile": "9717824858",
    "hiringManager": "Barkha "
  },
  {
    "id": "2402AA04",
    "name": "B Ram Prakash",
    "email": "ram@anveshan.farm",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": "8008699255",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2402AA01",
    "name": "Sandeep Tiwari",
    "email": "sandeep@anveshan.farm",
    "role": "Online Operations",
    "department": "Online Operations",
    "mobile": "9911445683",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2404AA02",
    "name": "Harsh Gupta",
    "email": "harsh@anveshan.farm",
    "role": "Branding",
    "department": "Branding",
    "mobile": "8791735556",
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "2404AA04",
    "name": "Ramkhilawan Prajapati",
    "email": "ramkhilawan@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": 7024204472,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2404AA07",
    "name": "Prince Kumar",
    "email": "prince@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": 9354478897,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2405AA03",
    "name": "PAVAN KUMAR",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": 9315751743,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2406AA04",
    "name": "Soni Roy",
    "email": "soni@anveshan.farm",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": 7827903601,
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2406AA06",
    "name": "Sudha Chopra",
    "email": "sudha@anveshan.farm",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": 9873448306,
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2406AA09",
    "name": "Reshma Patil",
    "email": "reshma@anveshan.farm",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": 9326454701,
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2406AA11",
    "name": "Kura Laxmi",
    "email": "kura@anveshan.farm",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": 6304798066,
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2408AA01",
    "name": "Yarra Obireddy Gari Raghunath Reddy",
    "email": "raghunath@anveshan.farm",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": "9398847490",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2408AA02",
    "name": "Vivek Saxena",
    "email": "vivek.saxena@anveshan.farm",
    "role": "Website",
    "department": "Website",
    "mobile": "9358840472",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2410AA04",
    "name": "Arun .",
    "email": "arun@anveshan.farm",
    "role": "Quality & NPD",
    "department": "Quality & NPD",
    "mobile": "9899721686",
    "hiringManager": "Poornima Saraswat"
  },
  {
    "id": "2410AA06",
    "name": "Utkarsh Singh Khati",
    "email": "utkarsh@anveshan.farm",
    "role": "Online Sales",
    "department": "Online Sales",
    "mobile": "9634216797",
    "hiringManager": "Nagasai Syam Sunder Vinnakota"
  },
  {
    "id": "2410AA09",
    "name": "Ramji Kumar",
    "email": "ramji@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": "7759868948",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2411AA01",
    "name": "Mohd Asad",
    "email": "asad@anveshan.farm",
    "role": "Products",
    "department": "Products",
    "mobile": "8527936438",
    "hiringManager": "Charan Singh"
  },
  {
    "id": "2411AA02",
    "name": "Tarun Gupta",
    "email": "tarungupta@anveshan.farm",
    "role": "Finance",
    "department": "Finance",
    "mobile": "7678119944",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2411AA05",
    "name": "Rajeev Aharwal",
    "email": "rajeev@anveshan.farm",
    "role": "Quality & NPD",
    "department": "Quality & NPD",
    "mobile": "8057945457",
    "hiringManager": "Poornima Saraswat"
  },
  {
    "id": "2411AA06",
    "name": "Lokesh Raj",
    "email": "lokesh@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": "7818938052",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2411AA09",
    "name": "Upendra Kumar Giri",
    "email": "upendra@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": "8882994613",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2501AA01",
    "name": "Manvik Aggarwal",
    "email": "manvik@anveshan.farm",
    "role": "Finance",
    "department": "Finance",
    "mobile": "8383083563",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2501AA04",
    "name": "Ujjawal Singh",
    "email": "ujjawal@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": "9711360966",
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "2504AA05",
    "name": "Sahil Sahane",
    "email": "sahil@anveshan.farm",
    "role": "Online Sales",
    "department": "Online Sales",
    "mobile": "7588058190",
    "hiringManager": "Nagasai Syam Sunder Vinnakota"
  },
  {
    "id": "2501AA07",
    "name": "Hariom .",
    "email": "hariom@anveshan.farm",
    "role": "Website",
    "department": "Website",
    "mobile": "7404377347",
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "2501AA08",
    "name": "Rishab Tilawat",
    "email": "rishabtilawat@anveshan.farm",
    "role": "Products",
    "department": "Products",
    "mobile": "8398978177",
    "hiringManager": "Charan Singh"
  },
  {
    "id": "2502AA03",
    "name": "Nandlal Kumar",
    "email": "nandlal@anveshan.farm",
    "role": "Online Operations",
    "department": "Online Operations",
    "mobile": "8210666087",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2502AA05",
    "name": "Sandeep Dharma Khandekar",
    "email": "sandeep1@anveshan.farm",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": "9967127270",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2502AA06",
    "name": "Sandhya .",
    "email": "",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": "9696996564",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2503AA04",
    "name": "Palak Agarwal",
    "email": "palak@anveshan.farm",
    "role": "Finance",
    "department": "Finance",
    "mobile": "9557230910",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2503AA05",
    "name": "Nishant Kumar",
    "email": "nishant@anveshan.farm",
    "role": "Finance",
    "department": "Finance",
    "mobile": "9899336362",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2503AA06",
    "name": "Sampada Sharma",
    "email": "sampada@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": "8837517099",
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "2504AA01",
    "name": "Mohammed Anees sheikh",
    "email": "anees.sheikh@anveshan.farm",
    "role": "Quality & NPD",
    "department": "Quality & NPD",
    "mobile": "9731509113",
    "hiringManager": "Poornima Saraswat"
  },
  {
    "id": "2504AA02",
    "name": "Jitendra Choudhary",
    "email": "jitendra@anveshan.farm",
    "role": "Website",
    "department": "Website",
    "mobile": "8471879851",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2504AA07",
    "name": "Shubham Kumar",
    "email": "shubham.kumar@anveshan.farm",
    "role": "Finance",
    "department": "Finance",
    "mobile": "9837568445",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2505AA02",
    "name": "Jyoti Kumari",
    "email": "jyoti@anveshan.farm",
    "role": "Finance",
    "department": "Finance",
    "mobile": "8882052965",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2505AA01",
    "name": "Jaiveer Arya",
    "email": "jaiveer@anveshan.farm",
    "role": "Online Sales",
    "department": "Online Sales",
    "mobile": "9818352834",
    "hiringManager": "Nagasai Syam Sunder Vinnakota"
  },
  {
    "id": "2505AA03",
    "name": "Aman Soni",
    "email": "aman@anveshan.farm",
    "role": "Finance",
    "department": "Finance",
    "mobile": "7518296300",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2505AA04",
    "name": "Rohit Kumar",
    "email": "rohit.kumar@anveshan.farm",
    "role": "Quality & NPD",
    "department": "Quality & NPD",
    "mobile": "9639514652",
    "hiringManager": "Poornima Saraswat"
  },
  {
    "id": "2505AA07",
    "name": "Vishwas Tanwar",
    "email": "vishwas@anveshan.farm",
    "role": "Technical",
    "department": "Technical",
    "mobile": "7082796056",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2505AA08",
    "name": "Kunal Prajapati",
    "email": "kunalprajapati@anveshan.farm",
    "role": "Technical",
    "department": "Technical",
    "mobile": "9818908237",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2506AA01",
    "name": "Sandeep Rajoriya",
    "email": "sandeeprajoriya@anveshan.farm",
    "role": "Quality & NPD",
    "department": "Quality & NPD",
    "mobile": "9630933700",
    "hiringManager": "Poornima Saraswat"
  },
  {
    "id": "2506AA02",
    "name": "Ashish Kumar Mishra",
    "email": "ashish.mishra@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": "9958914675",
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "2506AA05",
    "name": "Abhay Pratap Singh Negi",
    "email": "abhay@anveshan.farm",
    "role": "Website",
    "department": "Website",
    "mobile": "7409603343",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2506AA06",
    "name": "Meenakshi Panchal",
    "email": "meenakshi@anveshan.farm",
    "role": "Technical",
    "department": "Technical",
    "mobile": "9310079927",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2507AA01",
    "name": "Manorama Gupta",
    "email": "manorama@anveshan.farm",
    "role": "Quality & NPD",
    "department": "Quality & NPD",
    "mobile": 9628894905,
    "hiringManager": "Poornima Saraswat"
  },
  {
    "id": "2507AA04",
    "name": "Rocky Bajiya",
    "email": "rocky@anveshan.farm",
    "role": "Products",
    "department": "Products",
    "mobile": "9057274903",
    "hiringManager": "Charan Singh"
  },
  {
    "id": "2507AA05",
    "name": "Dheeraj Kumar",
    "email": "dheeraj@anveshan.farm",
    "role": "Online Sales",
    "department": "Online Sales",
    "mobile": "8076328506",
    "hiringManager": "Nagasai Syam Sunder Vinnakota"
  },
  {
    "id": "2507AA06",
    "name": "Nikunj Bansal",
    "email": "nikunj@anveshan.farm",
    "role": "Founder's Office",
    "department": "Founder's Office",
    "mobile": "9355521155",
    "hiringManager": "Kuldeep Parewa"
  },
  {
    "id": "2507AA07",
    "name": "Ankit Singh",
    "email": "ankit@anveshan.farm",
    "role": "Branding",
    "department": "Branding",
    "mobile": "6261729645",
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "2507AA09",
    "name": "Saksham Sharma",
    "email": "saksham@anveshan.farm",
    "role": "Products",
    "department": "Products",
    "mobile": "8929291391",
    "hiringManager": "Charan Singh"
  },
  {
    "id": "2507AA10",
    "name": "Arjun Kumar",
    "email": "arjun@anveshan.farm",
    "role": "Warehouse Operations",
    "department": "Warehouse Operations",
    "mobile": "8535899192",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2507AA11",
    "name": "Pooja Saini",
    "email": "pooja@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": "8905654780",
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "2508AA02",
    "name": "Sandip Sharma",
    "email": "sandipsharma@anveshan.farm",
    "role": "Website",
    "department": "Website",
    "mobile": "6386729030",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2508AA03",
    "name": "Anoop Sharma",
    "email": "anoop@anveshan.farm",
    "role": "Logistics",
    "department": "Logistics",
    "mobile": "8860910706",
    "hiringManager": "Charan Singh"
  },
  {
    "id": "2508AA04",
    "name": "Suvadip Chakraboarty",
    "email": "suvadip.chakraboarty@anveshan.farm",
    "role": "R&D",
    "department": "R&D",
    "mobile": "7407251726",
    "hiringManager": "Poornima Saraswat"
  },
  {
    "id": "2508AA06",
    "name": "Vishal Bhardwaj",
    "email": "vishal.bhardwaj@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": "9311614396",
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "2508AA09",
    "name": "Arjun Bagga",
    "email": "arjun.bagga@anveshan.farm",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": "9711130410",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2510AA04",
    "name": "Tarun Kumar",
    "email": "tarun.kumar@anveshan.farm",
    "role": "Finance",
    "department": "Finance",
    "mobile": "9999175034",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2509AA01",
    "name": "Rohit Kumar",
    "email": "",
    "role": "Operations",
    "department": "Operations",
    "mobile": "9193974202",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2509AA03",
    "name": "Anjali Yadav",
    "email": "anjali.yadav@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": "9717701334",
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "2509AA04",
    "name": "Jahnavi Badhan",
    "email": "jahnavi.badhan@anveshan.farm",
    "role": "Online Sales",
    "department": "Online Sales",
    "mobile": "7970464450",
    "hiringManager": "Nagasai Syam Sunder Vinnakota"
  },
  {
    "id": "2509AA05",
    "name": "Rahul Negi",
    "email": "rahul.negi@anveshan.farm",
    "role": "Branding",
    "department": "Branding",
    "mobile": "9315013020",
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "2510AA01",
    "name": "Kaushiki Thakuriya",
    "email": "kaushiki.thakuriya@anveshan.farm",
    "role": "Branding",
    "department": "Branding",
    "mobile": "8094003333",
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "2510AA02",
    "name": "Kushal Upadhyay",
    "email": "kushal@anveshan.farm",
    "role": "Manufacturing",
    "department": "Manufacturing",
    "mobile": "8923904788",
    "hiringManager": "Charan Singh"
  },
  {
    "id": "2511AA02",
    "name": "Yogesh .",
    "email": "yogesh1@anveshan.farm",
    "role": "Operations Gurgaon",
    "department": "Operations Gurgaon",
    "mobile": "9034320095",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2511AA03",
    "name": "Souvik Ghosh",
    "email": "souvik.ghosh@anveshan.farm",
    "role": "Online Operations",
    "department": "Online Operations",
    "mobile": "7682812327",
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "2511AA05",
    "name": "Gaurav Sharma",
    "email": "gaurav.sharma@anveshan.farm",
    "role": "Products",
    "department": "Products",
    "mobile": "8882914450",
    "hiringManager": "Charan Singh"
  },
  {
    "id": "2512AA01",
    "name": "Naveen Yadav",
    "email": "naveen.kumar@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": "9671935003",
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2512AA02",
    "name": "Palak Vohra",
    "email": "palak.vohra@anveshan.farm",
    "role": "Branding",
    "department": "Branding",
    "mobile": "9671402627",
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "2512AA03",
    "name": "Prabhat Paliya",
    "email": "prabhat.paliya@anveshan.farm",
    "role": "Founder's Office",
    "department": "Founder's Office",
    "mobile": "9650545772",
    "hiringManager": "Kuldeep Parewa"
  },
  {
    "id": "2512AA04",
    "name": "Kanakuntla Sowjanya",
    "email": "",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": "8019301842",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2601AA02",
    "name": "Manav Garg",
    "email": "manav@anveshan.farm",
    "role": "Website",
    "department": "Website",
    "mobile": "8302820877",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2601AA01",
    "name": "Rohit Kastwar",
    "email": "rohit.kastwar@anveshan.farm",
    "role": "Branding",
    "department": "Branding",
    "mobile": "9045063699",
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "2601AA03",
    "name": "Aashutosh Kumar Singh",
    "email": "aashutosh.singh@anveshan.farm",
    "role": "Offline Sales",
    "department": "Offline Sales",
    "mobile": "7667631060",
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "2601AA04",
    "name": "Kosal Kishor",
    "email": "kosal@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": 9259213368,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "2601AA05",
    "name": "Vivek Parmar",
    "email": "vivek.parmar@anveshan.farm",
    "role": "Finance",
    "department": "Finance",
    "mobile": 9156003632,
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "A01",
    "name": "Rakhshinda",
    "email": "rakhshinda@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": "",
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "A09",
    "name": "Megha",
    "email": "megha@anveshan.farm",
    "role": "Finance",
    "department": "Finance",
    "mobile": 8920076616,
    "hiringManager": "Palak Agarwal"
  },
  {
    "id": "A11",
    "name": "Himanshu Prajapat",
    "email": "himanshu@anveshan.farm",
    "role": "Website",
    "department": "Website",
    "mobile": 8708402319,
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "A13",
    "name": "Sushant Ovhal",
    "email": "sushant@anveshan.farm",
    "role": "Website",
    "department": "Website",
    "mobile": 8766724340,
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "A15",
    "name": "Nivedita Parakh",
    "email": "nivedita.parakh@anveshan.farm",
    "role": "Branding",
    "department": "Branding",
    "mobile": 7838150502,
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "A21",
    "name": "Akshat Alang",
    "email": "akshat.alang@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": 7814564606,
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "A19",
    "name": "Abhishek Kumar",
    "email": "abhishek.kumar@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": 7631349339,
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "A23",
    "name": "Saksham Khajuria",
    "email": "saksham.khajuria@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": 6005826134,
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "AA03",
    "name": "Manoj",
    "email": "manoj@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": 8059085321,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "A22",
    "name": "Anand Swaroop Srivastava ",
    "email": "anand.srivastava@anveshan.farm",
    "role": "Website",
    "department": "Website",
    "mobile": 9336080742,
    "hiringManager": "Jitendra Chaudhary"
  },
  {
    "id": "A24",
    "name": "Vaishnavi Gautam",
    "email": "vaishnavi.gautam@anveshan.farm",
    "role": "HR",
    "department": "HR",
    "mobile": 6386394074,
    "hiringManager": "Barkha "
  },
  {
    "id": "A26",
    "name": "Srivatsa Kapilavai",
    "email": "srivatsa.kapilavai@anveshan.farm",
    "role": "Branding",
    "department": "Branding",
    "mobile": 7794047699,
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "AA01",
    "name": "Manish Pant",
    "email": "manish.pant@anveshan.farm",
    "role": "HR",
    "department": "HR",
    "mobile": 8533856481,
    "hiringManager": "Barkha "
  },
  {
    "id": "AA02",
    "name": "Atul",
    "email": "atul.kumar@anveshan.farm",
    "role": "Operations",
    "department": "Operations",
    "mobile": 9990059407,
    "hiringManager": "Kosal Kisor"
  },
  {
    "id": "A25",
    "name": "Hardik Chandal",
    "email": "hardik@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": 7018209046,
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "A30",
    "name": "Mayank Ghai",
    "email": "mayank@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": 8827441239,
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "A27",
    "name": "Harsh Sen",
    "email": "",
    "role": "Admin",
    "department": "Admin",
    "mobile": 8595034591,
    "hiringManager": "Barkha "
  },
  {
    "id": "A28",
    "name": "Kartikeyan",
    "email": "kartikeyan.sharma@anveshan.farm",
    "role": "Branding",
    "department": "Branding",
    "mobile": 7300209807,
    "hiringManager": "Nivedita Parakh"
  },
  {
    "id": "A30",
    "name": "Deepanshu Bhatti",
    "email": "deepanshu@anveshan.farm",
    "role": "Customer Experience",
    "department": "Customer Experience",
    "mobile": 8264360468,
    "hiringManager": "Debashish Sahoo"
  },
  {
    "id": "AY01",
    "name": "Amisha Yadav",
    "email": "amisha.yadav@anveshan.farm",
    "role": "",
    "department": ""
  }
];
