sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    // "sap/ui/core/routing/History",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/Text",
    "sap/m/Label",
    "sap/ui/comp/valuehelpdialog/ValueHelpDialog"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Filter, FilterOperator, MessageToast, MessageBox, Dialog, Button, MobileLibrary, TextArea, Label, ValueHelpDialog) {
        "use strict";
        var TableMDL, OfficerCreateLocalMDL, CreatePendingLocalMDL, CreateQuaLocalMDL, OfficerFutureLocalMDL, OfficerOdataStoreMDL, OfficerHistoryMDL, semObjId;
        var that, OfficerLocalMDL, sPernr, sflag, sflagP, sflagQ, oTable, sTab, sTabP, sTabC, sTabQ, strdateH, endDateH;

        return Controller.extend("zincerappr.controller.View1", {
            onInit: function () {
                that = this;
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idBtnApproveC").setVisible(false);
                    this.getView().byId("idBtnRejectC").setVisible(false);
                    return;
                }
                OfficerLocalMDL = new JSONModel([]);
                this.getView().setModel(OfficerLocalMDL, "OfficerLocalMDL");
                OfficerLocalMDL.setSizeLimit("10000");

                this.getView().getModel("OfficerLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("OfficerLocalMDL").setProperty("/exitFullScreen", false);

                var sEmptyUC = [];
                TableMDL = new JSONModel([]);
                // TableMDL.setData(sEmptyUC);
                // that.getView().setModel(TableMDL, "TableMDL");

                //Approver main table
                OfficerCreateLocalMDL = new JSONModel();
                this.getView().setModel(OfficerCreateLocalMDL, "OfficerCreateLocalMDL");
                OfficerCreateLocalMDL.setSizeLimit("10000");

                //Pending table
                CreatePendingLocalMDL = new JSONModel();
                this.getView().setModel(CreatePendingLocalMDL, "CreatePendingLocalMDL");
                CreatePendingLocalMDL.setSizeLimit("10000");

                //Qualification table
                CreateQuaLocalMDL = new JSONModel();
                this.getView().setModel(CreateQuaLocalMDL, "CreateQuaLocalMDL");
                CreateQuaLocalMDL.setSizeLimit("10000");


                //Future increment
                OfficerFutureLocalMDL = new JSONModel();
                this.getView().setModel(OfficerFutureLocalMDL, "OfficerFutureLocalMDL");
                OfficerFutureLocalMDL.setSizeLimit("10000");


                OfficerOdataStoreMDL = new JSONModel();
                this.getView().setModel(OfficerOdataStoreMDL, "OfficerOdataStoreMDL");
                OfficerOdataStoreMDL.setSizeLimit("10000");

                //Claim History
                OfficerHistoryMDL = new JSONModel([]);
                OfficerHistoryMDL.setData(sEmptyUC);
                this.getView().setModel(OfficerHistoryMDL, "OfficerHistoryMDL");

                this.branch = "N"; //switchuser
                this.zone = "N";//switchuser 
                this.ValueHelpItem = "";


                // //Deployment code-2
                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                //  sPernr = fnGetuser.substring(2, 7);

                // Uncomment to run-2
                sPernr = "30606";


                this._fnCount();
            },

            _fnCount: function () {


                semObjId = sap.ushell.services.AppConfiguration.getCurrentApplication().sFixedShellHash;
                if (semObjId == "#ApproverOfficer-approve") {
                    sflag = "APP-OFF-C";
                } else if (semObjId == "#ApproverAward-approveas") {
                    sflag = "APP-AWARD-C";
                }

                // sflag = "APP-OFF-C"; //Comment all the flags while deploying

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
                    urlParameters: {
                        "$expand": "Increment"
                    },

                    success: (that._fGetReqOverviewTSuccess),
                    error: (that._fBackEndInvocationError)
                });

                if (semObjId == "#ApproverOfficer-approve") {
                    sflagP = "APP-OFF-P";
                } else if (semObjId == "#ApproverAward-approveas") {
                    sflagP = "APP-AWARD-P";
                }

                // sflagP = "APP-OFF-P";

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflagP + "',EndDateFilter='',StartDateFilter='')", {
                    urlParameters: {
                        "$expand": "Increment"
                    },

                    success: (that._fGetPendingDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                if (semObjId == "#ApproverOfficer-approve") {
                    sflagQ = "APP-OFF-Q";
                } else if (semObjId == "#ApproverAward-approveas") {
                    sflagQ = "APP-AWARD-Q";
                }

                // sflagQ ="APP-OFF-Q";

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflagQ + "',EndDateFilter='',StartDateFilter='')", {
                    urlParameters: {
                        "$expand": "Increment"
                    },

                    success: (that._fGetQualificationDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                that.getView().byId("monthYearIdH").setValue("");
                that.getView().byId("monthYearIdH1").setValue("");


                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                //  oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "')", {
                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
                    urlParameters: {
                        "$expand": "History"
                    },
                    success: (that._fGetHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },


            // test: function () {



            //     //Deployment code-1
            //     semObjId = sap.ushell.services.AppConfiguration.getCurrentApplication().sFixedShellHash ;
            //         if(semObjId == "#ApproverOfficer-approve"){
            //             sflag ="APP-OFF-C";
            //         } else if (semObjId == "#ApproverAward-approveas"){
            //             sflag="APP-AWARD-C";
            //        }

            //     // Uncomment to run-1
            //     // sflag = "APP-OFF-C";



            //     var aFilters = [];
            //     aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

            //     var oBackEndModel = this.getOwnerComponent().getModel();
            //     sap.ui.core.BusyIndicator.show(0);

            //     // var startDate = new Date("01-01-2022");
            //     // var endDate = new Date("12-31-2022");



            //     //Request Overview Table - Read call
            //     oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
            //         //  filters: aFilters,
            //         // expand : "Increment",
            //         urlParameters: {
            //             "$expand": "Increment"
            //         },

            //         success: (that._fGetReqOverviewTSuccess),
            //         error: (that._fBackEndInvocationError)
            //     });

            // },

            // onIconTabBarSelect: function (oEvent) {

            //     sTab = oEvent.getParameters().key;

            //     if (sTab == "pendingIncr") {
            //         sTabP = sTab;
            //     } else if (sTab == "currentIncr") {
            //         sTabC = sTab;
            //     } else if (sTab == "qualificationIncr") {
            //         sTabQ = sTab;
            //     }


            //     // if (sTabP == "pendingIncr") {

            //     // if(semObjId == "#ApproverOfficer-approve") {
            //     //     sflagP ="APP-OFF-P";
            //     // } else if (semObjId == "#ApproverAward-approveas") {
            //     //     sflagP="APP-AWARD-P";
            //     // }

            //     //     sflag = "APP-OFF-P";


            //     //     var oBackEndModel = this.getOwnerComponent().getModel();
            //     //     sap.ui.core.BusyIndicator.show(0);

            //     //     oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflagP + "',EndDateFilter='',StartDateFilter='')", {
            //     //         urlParameters: {
            //     //             "$expand": "Increment"
            //     //         }, 

            //     //         success: (that._fGetPendingDataSuccess),
            //     //         error: (that._fBackEndInvocationError)
            //     //     });

            //     // }


            //     // if (sTabQ == "qualificationIncr") {

            //     // if(semObjId == "#ApproverOfficer-approve") {
            //     //     sflagQ ="APP-OFF-Q";
            //     // } else if (semObjId == "#ApproverAward-approveas") {
            //     //     sflagQ="APP-AWARD-Q";
            //     // }

            //     //     // sflag = "APP-OFF-P";


            //     //     var oBackEndModel = this.getOwnerComponent().getModel();
            //     //     sap.ui.core.BusyIndicator.show(0);

            //     //     oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflagQ + "',EndDateFilter='',StartDateFilter='')", {
            //     //         urlParameters: {
            //     //             "$expand": "Increment"
            //     //         }, 

            //     //         success: (that._fGetQualificationDataSuccess),
            //     //         error: (that._fBackEndInvocationError)
            //     //     });

            //     // }

            //     // if (sTab == "fututreIncr") {

            //     //     //   that.handleMonthSel();
            //     // }

            //     if (sTab == "history") {


            //         var oBackEndModel = this.getOwnerComponent().getModel();
            //         sap.ui.core.BusyIndicator.show(0);

            //         //  oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "')", {
            //         oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
            //             urlParameters: {
            //                 "$expand": "History"
            //             },
            //             success: (that._fGetHistoryDataSuccess),
            //             error: (that._fBackEndInvocationError)
            //         });
            //     }
            // },

            //Request Overview Table Set
            _fGetReqOverviewTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                for (var i = 0; i < oData.Increment.results.length; i++) {

                    if (oData.Increment.results[i].Pernr !== null) {
                        oData.Increment.results[i].Pernr = oData.Increment.results[i].Pernr.substring(3, 8);
                    }

                }

                that.getView().getModel("OfficerCreateLocalMDL").setData(oData.Increment.results);

                that.getView().getModel("OfficerOdataStoreMDL").setData(oData);
                that.data = oData;
                // that.getView().getModel("OfficerOdataStoreMDL").setData(oData.History.results);  

                // that.data =  oData;  

                // if (oData.results.length > 0) {
                // var sLength = oData.results.length;
                // that.getView().getModel("TableMDL").setData(oData.results);
                // that.getView().getModel("TableMDL").updateBindings();
                // that.getView().getModel("ReqOverviewTLocalMDL").setProperty("/ReqOverviewTCount", sLength);
                // }

                // var oTable = that.getView().byId("idTable1");
                // oTable.bindAggregation("rows", {
                //     path: '/LeaveHistorySet'
                //     // filters: aFilters
                // });

                // that.getView().getModel("OfficerOdataStoreMDL").setData(oData.History.results);  

                var oTable = that.getView().byId("idTable1");
                oTable.setModel(that.getView().getModel("OfficerCreateLocalMDL"));
                oTable.bindRows("/");

            },

            //Pending table binding
            _fGetPendingDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();


                for (var i = 0; i < oData.Increment.results.length; i++) {

                    if (oData.Increment.results[i].Pernr !== null) {
                        oData.Increment.results[i].Pernr = oData.Increment.results[i].Pernr.substring(3, 8);
                    }

                }

                that.getView().getModel("CreatePendingLocalMDL").setData(oData.Increment.results);

                that.getView().getModel("OfficerOdataStoreMDL").setData(oData);
                that.data = oData;

                var oTable = that.getView().byId("idTable1P");
                oTable.setModel(that.getView().getModel("CreatePendingLocalMDL"));
                oTable.bindRows("/");

            },


            //Qualification table binding
            _fGetQualificationDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();


                for (var i = 0; i < oData.Increment.results.length; i++) {

                    if (oData.Increment.results[i].Pernr !== null) {
                        oData.Increment.results[i].Pernr = oData.Increment.results[i].Pernr.substring(3, 8);
                    }


                }

                that.getView().getModel("CreateQuaLocalMDL").setData(oData.Increment.results);


                that.getView().getModel("OfficerOdataStoreMDL").setData(oData);
                that.data = oData;

                var oTable = that.getView().byId("idTable1Q");
                oTable.setModel(that.getView().getModel("CreateQuaLocalMDL"));
                oTable.bindRows("/");

            },

            //Request future increment table set
            _fGetReqFutureIncSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();


                for (var i = 0; i < oData.results.length; i++) {

                    if (oData.results[i].Pernr !== null) {
                        oData.results[i].Pernr = oData.results[i].Pernr.substring(3, 8);
                    }

                }

                that.getView().getModel("OfficerFutureLocalMDL").setData(oData.results);


                that.data_Future = oData;

                var oTable = that.getView().byId("idTable3");
                oTable.setModel(that.getView().getModel("OfficerFutureLocalMDL"));
                oTable.bindRows("/");

            },





            //History success fn....
            _fGetHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                // var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                //     pattern: "dd-MM-yyyy"
                // });
                for (var i = 0; i < oData.History.results.length; i++) {
                    // oData.History.results[i].newStartDate = oDateTimeInstance.format(new Date(oData.History.results[i].StartDate));
                    // oData.History.results[i].newEndDate = oDateTimeInstance.format(new Date(oData.History.results[i].EndDate));
                    // oData.History.results[i].newZoldIncDate = oDateTimeInstance.format(new Date(oData.History.results[i].ZoldIncDate));
                    // oData.History.results[i].newZnewIncDate = oDateTimeInstance.format(new Date(oData.History.results[i].ZnewIncDate));


                    if (oData.History.results[i].Status == "P") {
                        oData.History.results[i].newStatus = "APPROVAL PENDING";
                    }
                    if (oData.History.results[i].Status == "A") {
                        oData.History.results[i].newStatus = "APPROVED";
                    }
                    if (oData.History.results[i].Status == "R") {
                        oData.History.results[i].newStatus = "REJECTED";
                    }

                    if (oData.History.results[i].Pernr !== null) {
                        oData.History.results[i].Pernr = oData.History.results[i].Pernr.substring(3, 8);
                    }

                }

                that.getView().getModel("OfficerHistoryMDL").setData(oData.History.results);


                // that.data =  oData; 

                var oTable = that.getView().byId("idTable2");
                oTable.setModel(that.getView().getModel("OfficerHistoryMDL"));
                oTable.bindRows("/");



            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = response.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },



            //Future & History Search Button for Filters
            fnSearch: function () {
                var oFilter = [], aFilter1 = [];
                //var sQuery = oEvent.getParameter("query");
                oFilter = new Filter({
                    filters: [
                        //    new Filter("Pernr", FilterOperator.Contains, searchField1.getValue()),
                    ]

                });


                var searchField = this.getView().byId("idSwitchPernr");
                if (searchField.getValue() != "") {
                    //  oFilter.aFilters.push(new Filter("Pernr", FilterOperator.Contains, searchField.getValue()));                
                    var newPernr = searchField.getValue().split(",");

                    var oFilter = new sap.ui.model.Filter({
                        filters: [
                            new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, newPernr[0]),
                            //     new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, '23651'),
                        ],
                        and: false,
                    });

                    for (var w = 1; w < newPernr.length; w++) {
                        oFilter.aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, newPernr[w]));
                    }

                }

                //History table search
                var searchField = this.getView().byId("idSwitchPernrH");
                if (searchField.getValue() != "") {
                    //  oFilter.aFilters.push(new Filter("Pernr", FilterOperator.Contains, searchField.getValue()));                
                    var newPernr = searchField.getValue().split(",");

                    var oFilter = new sap.ui.model.Filter({
                        filters: [
                            new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, newPernr[0]),
                            //     new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, '23651'),
                        ],
                        and: false,
                    });

                    for (var w = 1; w < newPernr.length; w++) {
                        oFilter.aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, newPernr[w]));
                    }

                }


                var searchField1 = this.getView().byId("branchId");
                if (searchField1.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Branch", FilterOperator.Contains, searchField1.getValue()));
                }

                var searchField2 = this.getView().byId("cadreId");
                if (searchField2.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Cadre", FilterOperator.Contains, searchField2.getValue()));
                }

                var searchField3 = this.getView().byId("zoneId");
                if (searchField3.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Zone", FilterOperator.Contains, searchField3.getValue()));
                }

                var searchField1 = this.getView().byId("branchIdH");
                if (searchField1.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Branch", FilterOperator.Contains, searchField1.getValue()));
                }

                var searchField2 = this.getView().byId("cadreIdH");
                if (searchField2.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Cadre", FilterOperator.Contains, searchField2.getValue()));
                }

                var searchField3 = this.getView().byId("zoneIdH");
                if (searchField3.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Zone", FilterOperator.Contains, searchField3.getValue()));
                }

                var dateRangeId = this.getView().byId("dateRangeIdH");
                if (dateRangeId.getValue() != "") {
                    oFilter.aFilters.push(new Filter("newZoldIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[0]));
                    oFilter.aFilters.push(new Filter("newZnewIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[1]));
                }

                // filter binding
                var oList = this.getView().byId("idTable3");
                var oBinding = oList.getBinding("rows");
                if (oFilter.aFilters.length > 0) {
                    //  oFilter.bAnd = true;
                    oBinding.filter(oFilter.aFilters, false);
                } else {
                    oBinding.filter(aFilter1);

                }

                // filter binding for History
                var oList = this.getView().byId("idTable2");
                var oBinding = oList.getBinding("rows");
                if (oFilter.aFilters.length > 0) {
                    //  oFilter.bAnd = true;
                    oBinding.filter(oFilter.aFilters, false);
                } else {
                    oBinding.filter(aFilter1);

                }

            },

            //Filter fn for history based on specific month and year...
            _fnHisMonthYear: function () {
                var month = that.getView().byId("monthYearIdH").getValue();
                var daysInMonth = new Date(month.split("-")[1], month.split("-")[0], 0).getDate();

                var monthTo = that.getView().byId("monthYearIdH1").getValue();
                var daysInMonthTo = new Date(monthTo.split("-")[1], monthTo.split("-")[0], 0).getDate();

                strdateH = new Date("'" + month.split("-")[0] + "-01-" + month.split("-")[1] + "'");
                strdateH.setDate(strdateH.getDate() + 1)

                endDateH = new Date("'" + monthTo.split("-")[0] + "-" + daysInMonthTo + "-" + monthTo.split("-")[1] + "'");
                endDateH.setDate(endDateH.getDate() + 1);

                strdateH = this.dateForSap(strdateH);
                endDateH = this.dateForSap(endDateH);


                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='" + endDateH + "',StartDateFilter='" + strdateH + "')", {
                    urlParameters: {
                        "$expand": "History"
                    },
                    success: (that._fGetHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });


            },

            //Filter fn for future based on specific month and year...

            handleMonthSel: function () {

                that.getView().byId("simpleFormId").setVisible(true);
                that.getView().byId("idTable3").setVisible(true);

                //   var  aFilters= new sap.ui.model.Filter({
                //         filters: [
                //           new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, '22236'),
                //           new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, '23651'),
                //         ],
                //         and: false,
                //       });


                //FIlter pernr logic starts
                //   var searchField = this.getView().byId("idSwitchPernr");
                //   if (searchField.getValue() != "") {
                //     //  oFilter.aFilters.push(new Filter("Pernr", FilterOperator.Contains, searchField.getValue()));

                //    var newPernr =  searchField.getValue().split(",");

                //    var  oFilter=new sap.ui.model.Filter({
                //           filters: [
                //             new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, newPernr[0]),
                //        //     new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, '23651'),
                //           ],
                //           and: false,
                //         });

                //         for(var w=1;w<newPernr.length;w++){
                //             oFilter.aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, newPernr[w]));
                //         }
                //   }

                //end

                //     var aFilters = [];
                //   //  aFilters = (new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                //   aFilters = (new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, '22236'));

                //   var aFilters4 = [];
                //   //  aFilters = (new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                //   aFilters4 = (new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, '23651'));

                var month = that.getView().byId("monthYearId").getValue();
                var daysInMonth = new Date(month.split("-")[1], month.split("-")[0], 0).getDate();

                var monthTo = that.getView().byId("monthYearId1").getValue();
                var daysInMonthTo = new Date(monthTo.split("-")[1], monthTo.split("-")[0], 0).getDate();

                var aFilters1 = [];
                //  var strdate = new Date('07-02-2022');
                var strdate = new Date("'" + month.split("-")[0] + "-01-" + month.split("-")[1] + "'");
                strdate.setDate(strdate.getDate() + 1)
                aFilters1.push(new sap.ui.model.Filter("StartDate", sap.ui.model.FilterOperator.EQ, strdate));

                // var aFilters2 = [];
                // var endDate = new Date('09-01-2022');
                var endDate = new Date("'" + monthTo.split("-")[0] + "-" + daysInMonthTo + "-" + monthTo.split("-")[1] + "'");
                endDate.setDate(endDate.getDate() + 1);
                aFilters1.push(new sap.ui.model.Filter("EndDate", sap.ui.model.FilterOperator.EQ, endDate));

                aFilters1.push(new sap.ui.model.Filter("Category", sap.ui.model.FilterOperator.EQ, sflag.includes('OFF') ? 'OFF' : 'AWARD'));

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);


                oBackEndModel.read("/FutureIncrementSet", {
                    filters: aFilters1,
                    success: (that._fGetReqFutureIncSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },



            handleLiveChangeFuture_PFNum: function (oEvent) {
                // build filter array

                var aFilter = [];
                var sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    aFilter.push(new Filter("Pernr", FilterOperator.Contains, sQuery));
                }

                // filter binding
                var oList = this.getView().byId("idTable3");
                var oBinding = oList.getBinding("rows");
                oBinding.filter(aFilter);

            },


            ///Main Search Bars Function
            handleLiveChange_FullSearch: function (oEvent) {
                // build filter array
                debugger;
                var oFilter = [], aFilter1 = [];
                //var sQuery = oEvent.getParameter("query");
                oFilter = new Filter({
                    filters: [
                        //    new Filter("Pernr", FilterOperator.Contains, searchField1.getValue()),
                    ]

                });

                var searchField1 = this.getView().byId("searchField1");
                if (searchField1.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Pernr", FilterOperator.Contains, searchField1.getValue()));
                }

                var searchField2 = this.getView().byId("searchField2");
                if (searchField2.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Name", FilterOperator.Contains, searchField2.getValue()));
                }

                var searchField3 = this.getView().byId("searchField3");
                if (searchField3.getValue() != "") {
                    oFilter.aFilters.push(new Filter("ZoneCode", FilterOperator.Contains, searchField3.getValue()));
                }

                var dateRangeId = this.getView().byId("dateRangeId");
                if (dateRangeId.getValue() != "") {
                    oFilter.aFilters.push(new Filter("newZoldIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[0]));
                    oFilter.aFilters.push(new Filter("newZnewIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[1]));
                }

                var searchField1 = this.getView().byId("searchField1P");
                if (searchField1.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Pernr", FilterOperator.Contains, searchField1.getValue()));
                }

                var searchField2 = this.getView().byId("searchField2P");
                if (searchField2.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Name", FilterOperator.Contains, searchField2.getValue()));
                }

                var searchField3 = this.getView().byId("searchField3P");
                if (searchField3.getValue() != "") {
                    oFilter.aFilters.push(new Filter("ZoneCode", FilterOperator.Contains, searchField3.getValue()));
                }

                var dateRangeId = this.getView().byId("dateRangeIdP");
                if (dateRangeId.getValue() != "") {
                    oFilter.aFilters.push(new Filter("newZoldIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[0]));
                    oFilter.aFilters.push(new Filter("newZnewIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[1]));
                }

                //Qualification search bar
                var searchField1 = this.getView().byId("searchField1Q");
                if (searchField1.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Pernr", FilterOperator.Contains, searchField1.getValue()));
                }

                var searchField2 = this.getView().byId("searchField2Q");
                if (searchField2.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Name", FilterOperator.Contains, searchField2.getValue()));
                }

                var searchField3 = this.getView().byId("searchField3Q");
                if (searchField3.getValue() != "") {
                    oFilter.aFilters.push(new Filter("ZoneCode", FilterOperator.Contains, searchField3.getValue()));
                }

                var dateRangeId = this.getView().byId("dateRangeIdQ");
                if (dateRangeId.getValue() != "") {
                    oFilter.aFilters.push(new Filter("newZoldIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[0]));
                    oFilter.aFilters.push(new Filter("newZnewIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[1]));
                }

                // filter binding
                var oList = this.getView().byId("idTable1");
                var oBinding = oList.getBinding("rows");
                if (oFilter.aFilters.length > 0) {
                    oBinding.filter(oFilter.aFilters, false);
                } else {
                    oBinding.filter(aFilter1);

                }

                // filter binding P
                var oList = this.getView().byId("idTable1P");
                var oBinding = oList.getBinding("rows");
                if (oFilter.aFilters.length > 0) {
                    oBinding.filter(oFilter.aFilters, false);
                } else {
                    oBinding.filter(aFilter1);

                }

                // filter binding Qualification
                var oList = this.getView().byId("idTable1Q");
                var oBinding = oList.getBinding("rows");
                if (oFilter.aFilters.length > 0) {
                    oBinding.filter(oFilter.aFilters, false);
                } else {
                    oBinding.filter(aFilter1);

                }


            },


            leaveNav: function () {
                //cross app navigation for Dependent App
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["LeaveRequest-create"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "LeaveRequest",
                        action: "create"
                    }

                }));

                var url = window.location.href.split('#')[0] + hash;
                sap.m.URLHelper.redirect(url, true);
                // var url = "http://www.google.com";


                // var msg = "Please update dependent details in HRMS for all schemes involving dependents ! ";
                // that.byId("idScrollText").setContent('<marquee style="font-size: 1.0rem;color: blue;font-height: 3.0rem;font-weight: italic">' + msg + '<a href=' + url + ' onmouseover="this.parentNode.stop()" onmouseout="this.parentNode.start()" target="_blank" >Navigate to My Dependent App</a>' + '</marquee>');

            },

            //Fn used to refresh after approving or rejecting...
            refreshPageFunction: function () {

                if (semObjId == "#ApproverOfficer-approve") {
                    sflag = "APP-OFF-C";
                } else if (semObjId == "#ApproverAward-approveas") {
                    sflag = "APP-AWARD-C";
                }

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
                    urlParameters: {
                        "$expand": "Increment"
                    },

                    success: (that._fGetReqOverviewTSuccess),
                    error: (that._fBackEndInvocationError)
                });

                if (semObjId == "#ApproverOfficer-approve") {
                    sflagP = "APP-OFF-P";
                } else if (semObjId == "#ApproverAward-approveas") {
                    sflagP = "APP-AWARD-P";
                }

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflagP + "',EndDateFilter='',StartDateFilter='')", {
                    urlParameters: {
                        "$expand": "Increment"
                    },

                    success: (that._fGetPendingDataSuccess),
                    error: (that._fBackEndInvocationError)
                });


                if (semObjId == "#InitiatorOfficer-initiatoroff") {
                    sflagQ = "INI-OFF-Q";
                } else if (semObjId == "#InitiatorAward-initiatoras") {
                    sflagQ = "INI-AWARD-Q";
                }

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflagQ + "',EndDateFilter='',StartDateFilter='')", {
                    urlParameters: {
                        "$expand": "Increment"
                    },

                    success: (that._fGetQualificationDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                that.getView().byId("monthYearIdH").setValue("");
                that.getView().byId("monthYearIdH1").setValue("");

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                //  oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "')", {
                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='2022-12-31',StartDateFilter='2022-01-01')", {
                    urlParameters: {
                        "$expand": "History"
                    },
                    success: (that._fGetHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },


            //Approve Button
            onPressApprove: function (oEvent) {

                var btnId = oEvent.mParameters.id.split('-')[oEvent.mParameters.id.split('-').length - 1];
                if (btnId == 'idBtnApproveC') {
                    oTable = that.getView().byId("idTable1");
                } else if (btnId == 'idBtnApproveP') {
                    oTable = that.getView().byId("idTable1P");
                } else if (btnId == 'idBtnApproveQ') {
                    oTable = that.getView().byId("idTable1Q");
                }

                var value = "A";
                // this.onUpdateApprdata(value);
                // var oTable = that.getView().byId("idTable1P");
                var sindices = oTable.getSelectedIndices();

                if (sindices.length == 0) {
                    sap.m.MessageBox.error("Please select at least one row.");
                    return;
                }

                var newArray = [];
                newArray.results = [];
                var newIndex = "";
                for (var i = 0; i < sindices.length; i++) {
                    //        newArray.results.push(oTable.getModel().getData()[sindices]);
                    newIndex = (oTable.getBinding("rows").aIndices[sindices[i]]);
                    newArray.results.push(oTable.getModel().getData()[newIndex]);
                }

                //payload
                that.data.ScreenType = sflag;
                that.data.Increment.results = [];

                for (var x = 0; x < newArray.results.length; x++) {
                    newArray.results[x].Status = "A";
                    delete newArray.results[x].newStatus;

                    that.data.Increment.results.push(newArray.results[x]);

                }
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);


                oBackEndModel.create(
                    "/HeaderIncrementSet", that.data, {
                    success: jQuery.proxy(this._fupdateApprSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },

            //Approve post/update call
            // onUpdateApprdata: function (value) {
            //     // this.getView().byId("idBtnApprove").setEnabled(false);

            //     var LocalModel = this.getView().getModel("OfficeCreateLocalMDL");





            // },

            _fupdateApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    // that.getView().byId("idBtnApproveC").setEnabled(true);
                    sap.m.MessageBox.success("Request has been Approved", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction == "OK") {
                                // that.getOwnerComponent().getRouter().navTo("RouteView1");
                                that.refreshPageFunction();
                            }
                        }
                    });

                } else {
                    var sMsg = "Error occured at backend: unable to update";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }
            },

            _fBackEndInvocationError1: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                // that.getView().byId("idBtnApprove").setEnabled(true);
                sap.m.MessageToast.show("Error");
                var sMsg;
                if (JSON.parse(oData.responseText)) {
                    // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }

                sap.m.MessageBox.error(sMsg, {
                    title: "Error",
                    actions: [sap.m.MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction == "OK") {
                            // that.getOwnerComponent().getRouter().navTo("RouteView1");
                        }
                    }
                });

            },

            //Reject Button
            onPressReject: function (oEvent) {

                var btnId = oEvent.mParameters.id.split('-')[oEvent.mParameters.id.split('-').length - 1];
                if (btnId == 'idBtnRejectC') {
                    oTable = that.getView().byId("idTable1");
                } else if (btnId == 'idBtnRejectP') {
                    oTable = that.getView().byId("idTable1P");
                } else if (btnId == 'idBtnRejectQ') {
                    oTable = that.getView().byId("idTable1Q");
                }

                var self = this;
                var oView = self.getView();
                // var oTable = that.getView().byId("idTable1");
                var sindices = oTable.getSelectedIndices();

                if (sindices.length == 0) {
                    sap.m.MessageBox.error("Please select at least one row.");
                    return;
                }

                var newArray = [];
                newArray.results = [];
                var newIndex = "";
                for (var i = 0; i < sindices.length; i++) {
                    //        newArray.results.push(oTable.getModel().getData()[sindices]);
                    newIndex = (oTable.getBinding("rows").aIndices[sindices[i]]);
                    newArray.results.push(oTable.getModel().getData()[newIndex]);
                }

                //payload
                that.data.ScreenType = sflag;
                that.data.Increment.results = [];



                // var oBackEndModel = this.getOwnerComponent().getModel();
                // sap.ui.core.BusyIndicator.show(0);

                var oDialog = new sap.m.Dialog({
                    title: 'Reject Comments',
                    type: 'Message',
                    // contentWidth: "550px",
                    // contentHeight: "150px",
                    content: [
                        new sap.m.Label({
                            text: 'Reject Increment',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new sap.m.TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 250,
                            showExceededText: true
                        })
                    ],
                    beginButton: new sap.m.Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() == "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");


                                for (var y = 0; y < newArray.results.length; y++) {
                                    newArray.results[y].Status = "R";
                                    newArray.results[y].Comments = self._sAprComments;

                                    // delete newArray.results[y].newStatus;

                                    that.data.Increment.results.push(newArray.results[y]);

                                }

                                oDialog.close();
                                self.onPressRejectcall(self._sAprComments);


                                // oBackEndModel.create(
                                //     "/HeaderIncrementSet", that.data, {
                                //     success: jQuery.proxy(this._fupdateRejSuccess, this),
                                //     error: jQuery.proxy(this._fBackEndInvocationError1, this)
                                // });

                            }
                        }
                    }),
                    endButton: new sap.m.Button({
                        text: 'Cancel',
                        press: function () {
                            oDialog.close();

                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();

                    }
                });

                oDialog.open();
            },

            //Reject post/update call
            onPressRejectcall: function () {
                // this.getView().byId("idBtnReject").setEnabled(true);
                // var LocalModel = this.getView().getModel("OfficerCreateLocalMDL");
                // var oModel = new sap.ui.model.json.JSONModel();
                // var sData = LocalModel.getJSON();
                // oModel.setJSON(sData);

                // for(var i=0;i<that.data.Increment.results.length;i++){
                //     that.data.Increment.results[i].Comments = rejecttxt;
                //     that.data.Increment.results[i].Status = "R";
                //    }


                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);


                oBackEndModel.create(
                    "/HeaderIncrementSet", that.data, {
                    success: jQuery.proxy(this._fupdateRejSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });
            },

            _fupdateRejSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Request has been Rejected", {
                    title: "Information",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction == "OK") {
                            that.refreshPageFunction();
                        }
                    }
                });
            },

            onItemPress: function (oEvent) {

                var selectedItem = oEvent.getParameter('listItem').getBindingContext().getObject().PERNR;
                if (that.ValueHelpItem == "") {
                    that.ValueHelpItem = selectedItem;
                } else {
                    that.ValueHelpItem = that.ValueHelpItem + "," + selectedItem;
                }

            },

            handleValueHelp1: function (oEvent) {
                var sInputValue = oEvent.getSource().getValue(),
                    oView = this.getView();

                // create value help dialog
                if (!this._pValueHelpDialog) {
                    this._pValueHelpDialog = new sap.m.Fragment({
                        id: oView.getId(),
                        name: "incrementapprover.Fragment.ValueHelp",
                        controller: this
                    }).then(function (oValueHelpDialog) {
                        oView.addDependent(oValueHelpDialog);
                        return oValueHelpDialog;
                    });
                }

                this._pValueHelpDialog.then(function (oValueHelpDialog) {
                    // create a filter for the binding
                    oValueHelpDialog.getBinding("items").filter([new sap.ui.model.Filter(
                        "PERNR",
                        sap.ui.model.FilterOperator.Contains,
                        sInputValue
                    )]);
                    // open value help dialog filtered by the input value
                    oValueHelpDialog.open(sInputValue);
                });
            },



            //Event triggered on F4 of switch pernr input is selected
            onValueHelpWithSuggestionsRequested: function (oEvent) {
                this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
                this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                    "incrementapprover.Fragment.ValueHelpDialogFilterbarWithSuggestions",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                //   this.CompanyCode = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
                this.CompanyCode = this.getView().byId("idSwitchPernr").getValue();
                sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(this.CompanyCode);
                if (this.CompanyCode == "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },

            //Event triggered on Search is utilized in F4 help
            onSearch: function (oEvent) {
                // var sValue = oEvent.getParameter("value");
                var sValue = oEvent.mParameters.query;
                this.CompanyCode = sValue;
                if (this.CompanyCode == "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },

            //Event triggered on Branch checkbox is selected
            fnSelectCheckBox: function () {
                var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idBranchchk").getSelected();
                if (oSelected == true) {
                    this.branch = "Y";
                } else {
                    this.branch = "N"
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            },

            //Event triggered on Zone checkbox is selected
            fnSelectCheckBoxzone: function () {
                var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idZonechk").getSelected();
                if (oSelected == true) {
                    this.zone = "Y";
                } else {
                    this.zone = "N"
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            },

            //Event triggered on "OK" button of f4 help dialog is pressed
            onConfirm: function (oEvent) {
                this.getView().byId("idSwitchPernr").setValue(that.ValueHelpItem);
                this._oValueHelpDialog.destroy();
            },

            //Event triggered on cancel/close of F4 Dialog is pressed
            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "N";
            },

            //Event triggered on click on cancel at Switch user Dialog
            onPressCancelSwitchUser: function () {
                //  this._idOpenDialogSwitchUser.destroy();
                //  this._idOpenDialogSwitchUser = null;

            },

            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    //           sOthersPerrn = otherUser;
                } else {
                    MessageToast.show("Enter Employee Number");
                }

            },

            //Event triggered on Switch user Dialog OK button is triggered
            onPressOKSwitchUser: function (oEvent) {
                var otherUser = this.getView().byId("idSwitchPernr").getValue();
                if (otherUser) {
                    //Internal method to call the API and display the data.
                    this._fnDisplayOtherPernr(otherUser);
                    //clear the data and destroy the dialog
                    this.getView().byId("idSwitchPernr").setValue("");
                } else {
                    //  this._idOpenDialogSwitchUser.close();
                }
            },

            //Date format
            dateForSap: function (exFormatDate) {
                if (exFormatDate !== undefined) {
                    var inDate = new Date(exFormatDate)
                    if (inDate.getFullYear() !== 1970) {

                        var tdDt = new Date(inDate);
                        var h = tdDt.getUTCHours();
                        var min = tdDt.getUTCMinutes() + 1;
                        var sec = tdDt.getUTCSeconds() + 1;

                        var uDtYyyy = '';
                        var year = '';
                        var mth = '';
                        var day = '';
                        var month = '';
                        var fDay = '';
                        year = tdDt.getFullYear();
                        mth = tdDt.getMonth();
                        day = tdDt.getDate();

                        if (mth < 10) {
                            month = (+(mth) + 1);
                            if (month < 10) {
                                month = "0" + month;
                            }
                        } else
                            month = "" + (+(mth) + 1);
                        if (day < 10)
                            fDay = '0' + day;
                        else
                            fDay = "" + day;
                        uDtYyyy = year + "-" + month + "-" + fDay;

                        var outDate = uDtYyyy;
                        return outDate;
                    }
                }
            },

            onValueHelpBranch: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                this.theTokenInput = this.getView().byId(oEvent.getParameter("id"));
                this.aKeys = ["CODE"];
                this.aDescr = ["TEXT"];
                // this.aBranch =["Zbranch"];
                var oValueHelpDialog = new ValueHelpDialog({
                    basicSearchText: "",
                    title: "Branch Code",
                    supportMultiselect: true,
                    supportRanges: false,
                    supportRangesOnly: false,
                    key: this.aKeys[0],
                    descriptionKey: this.aDescr[0],
                    // stretch: sap.ui.Device.system.phone,
                    resizable: true,
                    draggable: true,
                    contentWidth: "200px",
                    supportMultiselect: false,
                    ok: function (oControlEvent) {
                        var aTokens = oControlEvent.getParameter("tokens")[0].getKey();
                        this.getView().byId("branchId").setValue(aTokens);
                        // this.theTokenInput.setValue(oControlEvent.getParameters("tokens").tokens[0].getProperty("key"));

                        oValueHelpDialog.close();
                    }.bind(this),

                    cancel: function (oControlEvent) {
                        oValueHelpDialog.close();
                    },

                    selectionChange: function (oControlEvent) {
                        var aTokens = oControlEvent.getParameter("tokens");
                    },

                    afterClose: function () {
                        oValueHelpDialog.destroy();
                    }
                });
                var oColModel = new sap.ui.model.json.JSONModel();
                oColModel.setData({
                    cols: [{
                        label: "Zone Code",
                        template: "CODE"

                    }, {
                        label: "Zone Description",
                        template: "TEXT"

                    },

                    ]
                });
                oValueHelpDialog.getTable().setModel(oColModel, "columns");

                var oBackEndModel = this.getOwnerComponent().getModel();


                oValueHelpDialog.getTable().setEnableSelectAll(false);
                oValueHelpDialog.getTable().setMinAutoRowCount(6);



                oBackEndModel.callFunction(
                    "/Valuehelp", {
                    method: "GET",
                    urlParameters: {
                        Search: "",
                        Flag: "B"

                    },

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var json = new sap.ui.model.json.JSONModel(oData);
                        oValueHelpDialog.getTable().setModel(json);
                        oValueHelpDialog.getTable().bindAggregation("rows", {
                            path: "/results",
                            template: oValueHelpDialog.getTable().getModel("columns").oData.cols,
                            sortProperty: oValueHelpDialog.getTable().getModel("columns").oData.cols,
                        });


                        // oValueHelpDialog.setTokens(this.getView().byId("idSelPernr").getTokens()); //remember selection of selected pernr's from screen
                        oValueHelpDialog.update(); //refresh the table with final selected values

                        // oValueHelpDialog.getTable().addSelectionInterval(1,1);
                    }.bind(this),

                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)

                });

                var oFilterBar = new sap.ui.comp.filterbar.FilterBar({
                    advancedMode: true,
                    filterBarExpanded: false,
                    showGoOnFB: false,
                    searchEnabled: true,
                    showFilterConfiguration: false,
                    useToolbar: true
                });
                if (oFilterBar.setBasicSearch) {
                    oFilterBar.setBasicSearch(new sap.m.SearchField({
                        showSearchButton: true,
                        placeholder: "Search",
                        search: function (event) {
                            this.aSearch = event.getSource().getValue();
                            var oBackEndModel = this.getOwnerComponent().getModel();
                            sap.ui.core.BusyIndicator.show(0);

                            oBackEndModel.callFunction(
                                "/Valuehelp", {
                                method: "GET",
                                urlParameters: {
                                    Search: this.aSearch,
                                    Flag: "B"

                                },

                                success: function (oData, response) {
                                    sap.ui.core.BusyIndicator.hide();
                                    var json = new sap.ui.model.json.JSONModel(oData);
                                    oValueHelpDialog.getTable().setModel(json);
                                    oValueHelpDialog.getTable().bindAggregation("rows", {
                                        path: "/results",
                                        template: oValueHelpDialog.getTable().getModel("columns")
                                    });

                                    // oValueHelpDialog.setTokens(this.getView().byId("idSelPernr").getTokens()); //setting of not token req. as user may not click confirm button
                                    oValueHelpDialog.update(); //refresh the table with selected values post filter

                                }.bind(this),

                                error: function (oError) {
                                    sap.ui.core.BusyIndicator.hide();
                                }.bind(this)

                            });

                        }.bind(this)

                    }));
                }
                oValueHelpDialog.setFilterBar(oFilterBar);
                oValueHelpDialog.open();
                oValueHelpDialog.update();
            },

            onValueHelpZone: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                this.theTokenInput = this.getView().byId(oEvent.getParameter("id"));
                this.aKeys = ["CODE"];
                this.aDescr = ["TEXT"];
                // this.aBranch =["Zbranch"];
                var oValueHelpDialog = new ValueHelpDialog({
                    basicSearchText: "",
                    title: "Zone Code",
                    supportMultiselect: true,
                    supportRanges: false,
                    supportRangesOnly: false,
                    key: this.aKeys[0],
                    descriptionKey: this.aDescr[0],
                    // stretch: sap.ui.Device.system.phone,
                    resizable: true,
                    draggable: true,
                    contentWidth: "200px",
                    supportMultiselect: false,
                    ok: function (oControlEvent) {
                        var aTokens = oControlEvent.getParameter("tokens")[0].getKey();
                        this.getView().byId("zoneId").setValue(aTokens);
                        // this.theTokenInput.setValue(oControlEvent.getParameters("tokens").tokens[0].getProperty("key"));

                        oValueHelpDialog.close();
                    }.bind(this),

                    cancel: function (oControlEvent) {
                        oValueHelpDialog.close();
                    },

                    selectionChange: function (oControlEvent) {
                        var aTokens = oControlEvent.getParameter("tokens");
                    },

                    afterClose: function () {
                        oValueHelpDialog.destroy();
                    }
                });
                var oColModel = new sap.ui.model.json.JSONModel();
                oColModel.setData({
                    cols: [{
                        label: "Zone Code",
                        template: "CODE"

                    }, {
                        label: "Zone Description",
                        template: "TEXT"

                    },

                    ]
                });
                oValueHelpDialog.getTable().setModel(oColModel, "columns");

                var oBackEndModel = this.getOwnerComponent().getModel();


                oValueHelpDialog.getTable().setEnableSelectAll(false);
                oValueHelpDialog.getTable().setMinAutoRowCount(6);



                oBackEndModel.callFunction(
                    "/Valuehelp", {
                    method: "GET",
                    urlParameters: {
                        Search: "",
                        Flag: "Z"

                    },

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var json = new sap.ui.model.json.JSONModel(oData);
                        oValueHelpDialog.getTable().setModel(json);
                        oValueHelpDialog.getTable().bindAggregation("rows", {
                            path: "/results",
                            template: oValueHelpDialog.getTable().getModel("columns").oData.cols,
                            sortProperty: oValueHelpDialog.getTable().getModel("columns").oData.cols,
                        });


                        // oValueHelpDialog.setTokens(this.getView().byId("idSelPernr").getTokens()); //remember selection of selected pernr's from screen
                        oValueHelpDialog.update(); //refresh the table with final selected values

                        // oValueHelpDialog.getTable().addSelectionInterval(1,1);
                    }.bind(this),

                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)

                });

                var oFilterBar = new sap.ui.comp.filterbar.FilterBar({
                    advancedMode: true,
                    filterBarExpanded: false,
                    showGoOnFB: false,
                    searchEnabled: true,
                    showFilterConfiguration: false,
                    useToolbar: true
                });
                if (oFilterBar.setBasicSearch) {
                    oFilterBar.setBasicSearch(new sap.m.SearchField({
                        showSearchButton: true,
                        placeholder: "Search",
                        search: function (event) {
                            this.aSearch = event.getSource().getValue();
                            var oBackEndModel = this.getOwnerComponent().getModel();
                            sap.ui.core.BusyIndicator.show(0);

                            oBackEndModel.callFunction(
                                "/Valuehelp", {
                                method: "GET",
                                urlParameters: {
                                    Search: this.aSearch,
                                    Flag: "Z"

                                },

                                success: function (oData, response) {
                                    sap.ui.core.BusyIndicator.hide();
                                    var json = new sap.ui.model.json.JSONModel(oData);
                                    oValueHelpDialog.getTable().setModel(json);
                                    oValueHelpDialog.getTable().bindAggregation("rows", {
                                        path: "/results",
                                        template: oValueHelpDialog.getTable().getModel("columns")
                                    });

                                    // oValueHelpDialog.setTokens(this.getView().byId("idSelPernr").getTokens()); //setting of not token req. as user may not click confirm button
                                    oValueHelpDialog.update(); //refresh the table with selected values post filter

                                }.bind(this),

                                error: function (oError) {
                                    sap.ui.core.BusyIndicator.hide();
                                }.bind(this)

                            });

                        }.bind(this)

                    }));
                }
                oValueHelpDialog.setFilterBar(oFilterBar);
                oValueHelpDialog.open();
                oValueHelpDialog.update();
            },


        });
    });
