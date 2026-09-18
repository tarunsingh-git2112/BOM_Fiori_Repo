sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/comp/valuehelpdialog/ValueHelpDialog",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Filter, FilterOperator, ValueHelpDialog, MessageBox, Dialog, Label, Text, TextArea, Button, MobileLibrary, SimpleForm) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;
        var TableMDL, oDialog1, OfficerCreateLocalMDL, CreatePendingLocalMDL, CreateQuaLocalMDL, OfficerFutureLocalMDL, OfficerOdataStoreMDL, OfficerHistoryMDL;
        var that, OfficerLocalMDL, sflag, sflagP, sflagQ, sPernr, oTable, semObjId, sReqId, sTab, sTabC, sTabP, sTabQ, sPfno, strdateH, endDateH;
        return Controller.extend("bomhrms.dependent.controller.View1", {

            onInit: function () {
                that = this;

                //Validation Model
                OfficerLocalMDL = new JSONModel([]);
                this.getView().setModel(OfficerLocalMDL, "OfficerLocalMDL");
                OfficerLocalMDL.setSizeLimit("10000");

                this.getView().getModel("OfficerLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("OfficerLocalMDL").setProperty("/exitFullScreen", false);

                var sEmptyUC = [];
                TableMDL = new JSONModel([]);
                // TableMDL.setData(sEmptyUC);
                // that.getView().setModel(TableMDL, "TableMDL");

                //Current Model
                OfficerCreateLocalMDL = new JSONModel();
                this.getView().setModel(OfficerCreateLocalMDL, "OfficerCreateLocalMDL");
                OfficerCreateLocalMDL.setSizeLimit("10000");

                //Pending Model
                CreatePendingLocalMDL = new JSONModel();
                this.getView().setModel(CreatePendingLocalMDL, "CreatePendingLocalMDL");
                CreatePendingLocalMDL.setSizeLimit("10000");

                //Qualification Model
                CreateQuaLocalMDL = new JSONModel();
                this.getView().setModel(CreateQuaLocalMDL, "CreateQuaLocalMDL");
                CreateQuaLocalMDL.setSizeLimit("10000");

                //Future Model
                OfficerFutureLocalMDL = new JSONModel();
                this.getView().setModel(OfficerFutureLocalMDL, "OfficerFutureLocalMDL");
                OfficerFutureLocalMDL.setSizeLimit("10000");

                //oData Model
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

                //Uncomment 2 lines while deploying
                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "22236";
                // sPernr = "35326";
                // sPernr = "35531";
                // sPernr = "25646";
                // sPernr = "35688";
                // sPernr = "33343";
                // sPernr = "30606";
                this._fnCount();
                // this.test();
            },

            _fnCount: function () {
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idInCurrent").setVisible(false);
                    this.getView().byId("SimpleFormChangeColumn_twoGroups234").setVisible(false);
                    return;
                }
                semObjId = sap.ushell.services.AppConfiguration.getCurrentApplication().sFixedShellHash;

                if (semObjId == "#InitiatorOfficer-initiatoroff") {
                    sflag = "INI-OFF-C";
                } else if (semObjId == "#InitiatorAward-initiatoras") {
                    sflag = "INI-AWARD-C";
                }

                // sflag ="INI-OFF-C"; //Comment all the flags while deploying

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
                    urlParameters: {
                        "$expand": "Increment"
                    },

                    success: (that._fGetReqOverviewTSuccess),
                    error: (that._fBackEndInvocationError)
                });

                if (semObjId == "#InitiatorOfficer-initiatoroff") {
                    sflagP = "INI-OFF-P";
                } else if (semObjId == "#InitiatorAward-initiatoras") {
                    sflagP = "INI-AWARD-P";
                }

                // sflagP ="INI-OFF-P";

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

                // sflagQ ="INI-OFF-Q";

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

            //     //Uncomment 6 lines while deploying
            //     semObjId = sap.ushell.services.AppConfiguration.getCurrentApplication().sFixedShellHash ;
            //     if (semObjId == "#InitiatorOfficer-initiatoroff"){
            //             sflag ="INI-OFF-C";
            //         } else if (semObjId == "#InitiatorAward-initiatoras") {
            //             sflag="INI-AWARD-C";
            //        }

            //     //Comment while deploying
            //     sflag = "INI-OFF-C";

            //     var aFilters = [];
            //     aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

            //     var oBackEndModel = this.getOwnerComponent().getModel();
            //     sap.ui.core.BusyIndicator.show(0);

            //     // var startDate = (new Date().getFullYear()+"-01-01");
            //     // var endDate = (new Date().getFullYear()+"-12-31");


            //     // Request Overview Table - Read call
            //     // oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='"+endDate+"',StartDateFilter='"+startDate+"')", {
            //     oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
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

            //     if (sTabP == "pendingIncr") {

            //         //Uncomment 5 lines while deploying 
            //         if (semObjId == "#InitiatorOfficer-initiatoroff"){
            //             sflagP ="INI-OFF-P";
            //         } else if (semObjId == "#InitiatorAward-initiatoras") {
            //             sflagP ="INI-AWARD-P";
            //        }

            //         sflagP = "INI-OFF-P";


            //         var oBackEndModel = this.getOwnerComponent().getModel();
            //         sap.ui.core.BusyIndicator.show(0);

            //         oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflagP + "',EndDateFilter='',StartDateFilter='')", {
            //             urlParameters: {
            //                 "$expand": "Increment"
            //             }, 

            //             success: (that._fGetPendingDataSuccess),
            //             error: (that._fBackEndInvocationError)
            //         });

            //     }

            //     ///Qualification Tab
            //     if (sTabQ == "qualificationIncr") {

            //         //Uncomment 5 lines while deploying 
            //         if (semObjId == "#InitiatorOfficer-initiatoroff"){
            //             sflagQ ="INI-OFF-Q";
            //         } else if (semObjId == "#InitiatorAward-initiatoras") {
            //             sflagQ ="INI-AWARD-Q";
            //        }

            //         sflagP = "INI-OFF-P";


            //         var oBackEndModel = this.getOwnerComponent().getModel();
            //         sap.ui.core.BusyIndicator.show(0);

            //         oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflagQ + "',EndDateFilter='',StartDateFilter='')", {
            //             urlParameters: {
            //                 "$expand": "Increment"
            //             }, 

            //             success: (that._fGetQualificationDataSuccess),
            //             error: (that._fBackEndInvocationError)
            //         });

            //     }

            //     if (sTab == "fututreIncr") {

            //         //   that.handleMonthSel();
            //     }

            //     if (sTab == "history") {

            //         that.getView().byId("monthYearIdH").setValue("");
            //         that.getView().byId("monthYearIdH1").setValue("");

            //             var oBackEndModel = this.getOwnerComponent().getModel();
            //             sap.ui.core.BusyIndicator.show(0);

            //             //  oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "')", {
            //             oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
            //                 urlParameters: {
            //                     "$expand": "History"
            //                 },
            //                 success: (that._fGetHistoryDataSuccess),
            //                 error: (that._fBackEndInvocationError)
            //             });

            //     }
            // },


            //Request Current Overview Table Set
            _fGetReqOverviewTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd-MM-yyyy"
                });

                // var url = window.location.href.split('#')[0];
                // if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                //     that.OTP();
                // } else {

                    for (var i = 0; i < oData.Increment.results.length; i++) {
                        // // if (oData.Increment.results[i].StartDate !== null || oData.Increment.results[i].EndDate !== null || oData.Increment.results[i].ZoldIncDate !== null || oData.Increment.results[i].ZnewIncDate !== null || oData.Increment.results[i].RevisedIncDt !== null || oData.Increment.results[i].RestorIncDt !== null) {
                        //     oData.Increment.results[i].newStartDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].StartDate));
                        //     oData.Increment.results[i].newEndDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].EndDate));
                        //     oData.Increment.results[i].newZoldIncDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ZoldIncDate));
                        //     oData.Increment.results[i].newZnewIncDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ZnewIncDate));
                        //     // oData.Increment.results[i].RevisedIncDt = oDateTimeInstance.format(new Date(oData.Increment.results[i].RevisedIncDt));
                        //     oData.Increment.results[i].newRevisedIncDt = oDateTimeInstance.format(new Date(oData.Increment.results[i].RevisedIncDt));
                        //     oData.Increment.results[i].newRestorIncDt = oDateTimeInstance.format(new Date(oData.Increment.results[i].RestorIncDt));
                        // } 
                        if (oData.Increment.results[i].Pernr !== null) {
                            oData.Increment.results[i].nPernr = oData.Increment.results[i].Pernr.substring(3, 8);
                        }
                        if (oData.Increment.results[i].StartDate !== null) {
                            oData.Increment.results[i].newStartDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].StartDate));
                        }
                        if (oData.Increment.results[i].EndDate !== null) {
                            oData.Increment.results[i].newEndDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].EndDate));
                        }
                        if (oData.Increment.results[i].ZoldIncDate !== null) {
                            oData.Increment.results[i].newZoldIncDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ZoldIncDate));
                        }
                        if (oData.Increment.results[i].ZnewIncDate !== null) {
                            oData.Increment.results[i].newZnewIncDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ZnewIncDate));
                        }
                        if (oData.Increment.results[i].AppProcDate !== null) {
                            oData.Increment.results[i].newAppProcDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].AppProcDate));
                        }
                        if (oData.Increment.results[i].ReqProcDate !== null) {
                            oData.Increment.results[i].newReqProcDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ReqProcDate));
                        }
                        if (oData.Increment.results[i].RevisedIncDt !== null) {
                            oData.Increment.results[i].newRevisedIncDt = oDateTimeInstance.format(new Date(oData.Increment.results[i].RevisedIncDt));
                        }
                        if (oData.Increment.results[i].RestorIncDt !== null) {
                            oData.Increment.results[i].newRestorIncDt = oDateTimeInstance.format(new Date(oData.Increment.results[i].RestorIncDt));
                        }

                    }

                    that.getView().getModel("OfficerCreateLocalMDL").setData(oData.Increment.results);
                    // that.getView().getModel("CreatePendingLocalMDL").setData(oData.Increment.results);


                    that.getView().getModel("OfficerOdataStoreMDL").setData(oData);

                    that.data = oData;

                    var oTable = that.getView().byId("idTable1");
                    oTable.setModel(that.getView().getModel("OfficerCreateLocalMDL"));
                    oTable.bindRows("/");
                // }
            },

            // //Navigate to Home Page
            // onNavToHomePage: function () {
            //     var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
            //     oCrossAppNavigator.isIntentSupported(["Shell-home"])
            //         .done(function (aResponses) { })
            //         .fail(function () { });
            //     var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
            //         target: {
            //             shellHash: "#Shell-home"
            //             // semanticObject: "Shell",
            //             // action: "home"
            //         }
            //     }));

            //     var url = window.location.href.split('#')[0] + hash;
            //     // sap.m.URLHelper.redirect(url, true);
            //     sap.m.URLHelper.redirect(url);
            // },

            // OTP: function () {
            //     var self = this;
            //     var oView = self.getView();
            //     var oDialog = new Dialog({
            //         title: '',
            //         type: 'Message',
            //         content: [
            //             new Text({
            //                 text: 'Validate Captcha and OTP',
            //                 labelFor: 'sOTP'
            //             }),
            //         ],
            //         beginButton: new Button({
            //             type: MobileLibrary.ButtonType.Yes,
            //             text: 'OK',
            //             press: function () {
            //                 oDialog.destroy();
            //                 that._fOTPSuccess();
            //             }
            //         }),
            //         endButton: new Button({
            //             text: 'Back',
            //             press: function () {
            //                 that.onNavToHomePage();
            //                 oDialog.destroy();
            //                 // oDialog.close();
            //             }
            //         }),
            //         afterClose: function () {
            //             oDialog.destroy();
            //         }
            //     });
            //     oDialog.open();
            // },

            // _fOTPSuccess: function () {
            //     sap.ui.core.BusyIndicator.hide();

            //     var self = that;
            //     var oView = self.getView();

            //     oDialog1 = new Dialog({
            //         title: 'Validate your Captcha and OTP',
            //         contentWidth: "70%",
            //         contentHeight: "70%",
            //         content: [
            //             new SimpleForm({
            //                 title: 'Validate your Captcha',
            //                 layout: "ResponsiveGridLayout",
            //                 editable: false,
            //                 labelSpanXL: 3,
            //                 labelSpanL: 3,
            //                 labelSpanM: 3,
            //                 labelSpanS: 12,
            //                 adjustLabelSpan: true,
            //                 emptySpanXL: 4,
            //                 emptySpanL: 4,
            //                 emptySpanM: 4,
            //                 emptySpanS: 0,
            //                 columnsXL: 1,
            //                 columnsL: 1,
            //                 columnsM: 1,
            //                 singleContainerFullSize: false,
            //                 content: [
            //                     new TextArea({
            //                         editable: false,
            //                         id: 'generatecaptcha',
            //                     }),
            //                     new Button({
            //                         text: 'Refresh',
            //                         width: '80%',
            //                         id: 'idRefresh',
            //                         press: function () {
            //                             sap.ui.getCore().byId("idEotp").setVisible(false);
            //                             sap.ui.getCore().byId("sOTP").setVisible(false);
            //                             sap.ui.getCore().byId("idValidate").setVisible(false);
            //                             sap.ui.getCore().byId("captchacheck").setValue("");
            //                             var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
            //                                 "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
            //                                 "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
            //                                 "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
            //                                 "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
            //                                 "y", "z");
            //                             for (var i = 0; i < 6; i++) {
            //                                 var a = alpha[Math.floor(Math.random() * alpha.length)];
            //                                 var b = Math.ceil(Math.random() * 10) + "";
            //                                 var c = alpha[Math.floor(Math.random() * alpha.length)];
            //                                 var d = alpha[Math.floor(Math.random() * alpha.length)];
            //                                 var e = Math.ceil(Math.random() * 10) + "";
            //                                 var f = alpha[Math.floor(Math.random() * alpha.length)];
            //                                 var g = alpha[Math.floor(Math.random() * alpha.length)];
            //                             }
            //                             self.code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
            //                             self.bCode = self.code.split(" ").join("");
            //                             sap.ui.getCore().byId("generatecaptcha").setValue(self.bCode);
            //                         }
            //                     }),
            //                     new Label({
            //                         text: "Please Enter the Captcha"
            //                     }),
            //                     new TextArea('captchacheck', {
            //                         editable: true,
            //                         placeholder: 'Enter Captcha',
            //                         liveChange: function () {
            //                             $('#captchacheck').on("paste", function (e) {
            //                                 e.preventDefault();
            //                             });

            //                         }
            //                     }),
            //                     new Button({
            //                         text: 'Check',
            //                         width: '80%',
            //                         id: 'idCheck',
            //                         press: function () {
            //                             self.Input1 = sap.ui.getCore().byId("generatecaptcha").getValue();
            //                             self.Input2 = sap.ui.getCore().byId("captchacheck").getValue();
            //                             if (self.Input1 === "") {
            //                                 sap.m.MessageBox.error("Please enter the captcha");
            //                             }
            //                             else if (self.Input1 === self.Input2) {
            //                                 sap.m.MessageBox.success("Enter captcha is correct", {
            //                                     title: "Success",
            //                                     actions: [sap.m.MessageBox.Action.OK],
            //                                     EmphasizedAction: sap.m.MessageBox.Action.OK,
            //                                     onClose: function (oAction) {
            //                                         if (oAction === "OK") {
            //                                             sap.ui.getCore().byId("captchacheck").setEditable(false);
            //                                             sap.ui.getCore().byId("idCheck").setEnabled(false);
            //                                             sap.ui.getCore().byId("idRefresh").setEnabled(false);
            //                                             var oBackEndModel = that.getOwnerComponent().getModel();
            //                                             oBackEndModel.setUseBatch(false);
            //                                             sap.ui.core.BusyIndicator.show();

            //                                             oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='')", {
            //                                                 success: function (oData, response) {
            //                                                     sap.ui.core.BusyIndicator.hide();
            //                                                     sap.ui.getCore().byId("idEotp").setVisible(true);
            //                                                     sap.ui.getCore().byId("sOTP").setVisible(true);
            //                                                     sap.ui.getCore().byId("idValidate").setVisible(true);
            //                                                 }.bind(this),
            //                                                 error: (that._fBackEndInvocationError2)
            //                                             });
            //                                         }
            //                                     }
            //                                 });
            //                             }
            //                             else {
            //                                 sap.m.MessageBox.error("Enter captcha is wrong", {
            //                                     title: "Error",
            //                                     actions: [sap.m.MessageBox.Action.OK],
            //                                     EmphasizedAction: sap.m.MessageBox.Action.OK,
            //                                     onClose: function (oAction) {
            //                                         if (oAction === "OK") {
            //                                             sap.ui.getCore().byId("captchacheck").setValue("");
            //                                         }
            //                                     }
            //                                 });
            //                             }
            //                         }
            //                     }),
            //                     new Label({
            //                         text: 'Enter Your OTP',
            //                         labelFor: 'otp',
            //                         id: 'idEotp',
            //                         visible: false
            //                     }),
            //                     new TextArea('sOTP', {
            //                         width: '100%',
            //                         placeholder: 'Enter OTP',
            //                         maxLength: 6,
            //                         showExceededText: true,
            //                         visible: false
            //                     })
            //                 ]
            //             }),
            //         ],
            //         beginButton: new Button({
            //             type: MobileLibrary.ButtonType.Validate,
            //             text: 'Validate',
            //             id: 'idValidate',
            //             visible: false,
            //             press: function () {
            //                 self._sOTP = sap.ui.getCore().byId('sOTP').getValue();
            //                 // if (OTP == self._sOTP) {
            //                 if (self._sOTP == "") {
            //                     sap.m.MessageBox.error("Please the OTP");
            //                     return;
            //                 }
            //                 var oBackEndModel = that.getOwnerComponent().getModel();
            //                 oBackEndModel.setUseBatch(false);
            //                 sap.ui.core.BusyIndicator.show();
            //                 oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='" + self._sOTP + "')", {
            //                     success: (that._fupdateOTPSuccess),
            //                     error: (that._fBackEndInvocationError2)
            //                 });
            //                 oDialog1.destroy();
            //             }
            //         }),

            //         endButton: new Button({
            //             text: 'Cancel',
            //             press: function () {
            //                 that.onNavToHomePage();
            //                 oDialog1.destroy();
            //                 // oDialog.close();
            //             }
            //         }),
            //         afterClose: function () {
            //             oDialog1.destroy();
            //         }
            //     });
            //     oDialog1.open();
            //     that.Captcha();
            //     that.CaptchaCopy();
            // },

            // Captcha: function () {
            //     var self = that;
            //     var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
            //         "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
            //         "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
            //         "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
            //         "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
            //         "y", "z");
            //     for (var i = 0; i < 6; i++) {
            //         var a = alpha[Math.floor(Math.random() * alpha.length)];
            //         var b = Math.ceil(Math.random() * 10) + "";
            //         var c = alpha[Math.floor(Math.random() * alpha.length)];
            //         var d = alpha[Math.floor(Math.random() * alpha.length)];
            //         var e = Math.ceil(Math.random() * 10) + "";
            //         var f = alpha[Math.floor(Math.random() * alpha.length)];
            //         var g = alpha[Math.floor(Math.random() * alpha.length)];
            //     }
            //     var code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
            //     var bCode = code.split(" ").join("");
            //     sap.ui.getCore().byId("generatecaptcha").setValue(bCode);
            // },

            // _fupdateOTPSuccess: function (oData) {
            //     sap.ui.core.BusyIndicator.hide();
            //     if (oData.Status == "X") {
            //         that._fnCount();
            //     }
            //     else {
            //         sap.m.MessageBox.error("Incorrect OTP", {
            //             title: "Error",
            //             actions: [sap.m.MessageBox.Action.OK],
            //             EmphasizedAction: sap.m.MessageBox.Action.OK,
            //             onClose: function (oAction) {
            //                 if (oAction === "OK") {
            //                     var url = window.location.href.split('#')[0];
            //                     if ((url.includes("testbomhrms.bankofmaharashtra.in"))) {
            //                         window.location.href = "https://testbomhrms.bankofmaharashtra.in:44300/sap/public/bc/icf/logoff?sap-client=220";
            //                     }
            //                     if ((url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
            //                         window.location.href = "https://bomstaffhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=420";
            //                     }
            //                 }
            //             }
            //         });
            //     }
            // },

            // CaptchaCopy: function () {
            //     $('#captchacheck').on("paste", function (e) {
            //         e.preventDefault();
            //     });
            // },

            // _fBackEndInvocationError2: function (oData, response) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var Mssg = oData.responseText.slice(72, 101);
            //     sap.m.MessageBox.error(Mssg, {
            //         title: "Error",
            //         actions: [sap.m.MessageBox.Action.OK],
            //         EmphasizedAction: sap.m.MessageBox.Action.OK,
            //         onClose: function (oAction) {
            //             if (oAction === "OK") {
            //                 that.onNavToHomePage();
            //                 oDialog1.destroy();
            //             }
            //         }
            //     });
            // },

            //Success fn for pending tab...
            _fGetPendingDataSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();

                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd-MM-yyyy"
                });
                // var url = window.location.href.split('#')[0];
                // if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                //     that.OTP();
                // } else {
                    for (var i = 0; i < oData.Increment.results.length; i++) {

                        if (oData.Increment.results[i].Pernr !== null) {
                            oData.Increment.results[i].nPernr = oData.Increment.results[i].Pernr.substring(3, 8);
                        }

                        if (oData.Increment.results[i].StartDate !== null) {
                            oData.Increment.results[i].newStartDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].StartDate));
                        }
                        if (oData.Increment.results[i].EndDate !== null) {
                            oData.Increment.results[i].newEndDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].EndDate));
                        }
                        if (oData.Increment.results[i].ZoldIncDate !== null) {
                            oData.Increment.results[i].newZoldIncDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ZoldIncDate));
                        }
                        if (oData.Increment.results[i].ZnewIncDate !== null) {
                            oData.Increment.results[i].newZnewIncDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ZnewIncDate));
                        }
                        if (oData.Increment.results[i].AppProcDate !== null) {
                            oData.Increment.results[i].newAppProcDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].AppProcDate));
                        }
                        if (oData.Increment.results[i].ReqProcDate !== null) {
                            oData.Increment.results[i].newReqProcDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ReqProcDate));
                        }
                        if (oData.Increment.results[i].RevisedIncDt !== null) {
                            oData.Increment.results[i].newRevisedIncDt = oDateTimeInstance.format(new Date(oData.Increment.results[i].RevisedIncDt));
                        }
                        if (oData.Increment.results[i].RestorIncDt !== null) {
                            oData.Increment.results[i].newRestorIncDt = oDateTimeInstance.format(new Date(oData.Increment.results[i].RestorIncDt));
                        }

                    }

                    that.getView().getModel("CreatePendingLocalMDL").setData(oData.Increment.results);

                    that.getView().getModel("OfficerOdataStoreMDL").setData(oData);

                    that.data = oData;

                    var oTable = that.getView().byId("idTable1P");
                    oTable.setModel(that.getView().getModel("CreatePendingLocalMDL"));
                    oTable.bindRows("/");
                // }

            },


            //Success fn for data in Qualification Tab
            _fGetQualificationDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd-MM-yyyy"
                });
                var url = window.location.href.split('#')[0];
                // if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                //     that.OTP();
                // } else {

                    for (var i = 0; i < oData.Increment.results.length; i++) {

                        if (oData.Increment.results[i].Pernr !== null) {
                            oData.Increment.results[i].nPernr = oData.Increment.results[i].Pernr.substring(3, 8);
                        }

                        if (oData.Increment.results[i].StartDate !== null) {
                            oData.Increment.results[i].newStartDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].StartDate));
                        }
                        if (oData.Increment.results[i].EndDate !== null) {
                            oData.Increment.results[i].newEndDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].EndDate));
                        }
                        if (oData.Increment.results[i].ZoldIncDate !== null) {
                            oData.Increment.results[i].newZoldIncDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ZoldIncDate));
                        }
                        if (oData.Increment.results[i].ZnewIncDate !== null) {
                            oData.Increment.results[i].newZnewIncDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ZnewIncDate));
                        }
                        if (oData.Increment.results[i].AppProcDate !== null) {
                            oData.Increment.results[i].newAppProcDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].AppProcDate));
                        }
                        if (oData.Increment.results[i].ReqProcDate !== null) {
                            oData.Increment.results[i].newReqProcDate = oDateTimeInstance.format(new Date(oData.Increment.results[i].ReqProcDate));
                        }
                        if (oData.Increment.results[i].RevisedIncDt !== null) {
                            oData.Increment.results[i].newRevisedIncDt = oDateTimeInstance.format(new Date(oData.Increment.results[i].RevisedIncDt));
                        }
                        if (oData.Increment.results[i].RestorIncDt !== null) {
                            oData.Increment.results[i].newRestorIncDt = oDateTimeInstance.format(new Date(oData.Increment.results[i].RestorIncDt));
                        }

                    }

                    that.getView().getModel("CreateQuaLocalMDL").setData(oData.Increment.results);

                    that.getView().getModel("OfficerOdataStoreMDL").setData(oData);

                    that.data = oData;

                    var oTable = that.getView().byId("idTable1Q");
                    oTable.setModel(that.getView().getModel("CreateQuaLocalMDL"));
                    oTable.bindRows("/");
                // }
            },


            //Success fn for history table
            _fGetHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd-MM-yyyy"
                });

                for (var i = 0; i < oData.History.results.length; i++) {

                    if (oData.History.results[i].Pernr !== null) {
                        oData.History.results[i].nPernr = oData.History.results[i].Pernr.substring(3, 8);
                    }

                    if (oData.History.results[i].StartDate !== null) {
                        oData.History.results[i].newStartDate = oDateTimeInstance.format(new Date(oData.History.results[i].StartDate));
                    }
                    if (oData.History.results[i].EndDate !== null) {
                        oData.History.results[i].newEndDate = oDateTimeInstance.format(new Date(oData.History.results[i].EndDate));
                    }
                    if (oData.History.results[i].ZoldIncDate !== null) {
                        oData.History.results[i].newZoldIncDate = oDateTimeInstance.format(new Date(oData.History.results[i].ZoldIncDate));
                    }
                    if (oData.History.results[i].ZnewIncDate !== null) {
                        oData.History.results[i].newZnewIncDate = oDateTimeInstance.format(new Date(oData.History.results[i].ZnewIncDate));
                    }
                    if (oData.History.results[i].AppProcDate !== null) {
                        oData.History.results[i].newAppProcDate = oDateTimeInstance.format(new Date(oData.History.results[i].AppProcDate));
                    }
                    if (oData.History.results[i].ReqProcDate !== null) {
                        oData.History.results[i].newReqProcDate = oDateTimeInstance.format(new Date(oData.History.results[i].ReqProcDate));
                    }
                    if (oData.History.results[i].RevisedIncDt !== null) {
                        oData.History.results[i].newRevisedIncDt = oDateTimeInstance.format(new Date(oData.History.results[i].RevisedIncDt));
                    }
                    if (oData.History.results[i].RestorIncDt !== null) {
                        oData.History.results[i].newRestorIncDt = oDateTimeInstance.format(new Date(oData.History.results[i].RestorIncDt));
                    }

                    if (oData.History.results[i].Status == "P") {
                        oData.History.results[i].newStatus = "Approval Pending";
                    }
                    if (oData.History.results[i].Status == "A") {
                        oData.History.results[i].newStatus = "Approved";
                    }
                    if (oData.History.results[i].Status == "R") {
                        oData.History.results[i].newStatus = "Reject";
                    }
                }

                that.getView().getModel("OfficerHistoryMDL").setData(oData.History.results);


                var oTable = that.getView().byId("idTable2");
                oTable.setModel(that.getView().getModel("OfficerHistoryMDL"));
                oTable.bindRows("/");

            },

            //Error fn for all the calls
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

            //Fn for all the filters...
            fnSearch: function () {
                var oFilter = [], aFilter1 = [];
                //var sQuery = oEvent.getParameter("query");
                oFilter = new Filter({
                    filters: [
                        //    new Filter("Pernr", FilterOperator.Contains, searchField1.getValue()),
                    ]

                });

                //Future table search
                var searchField = this.getView().byId("idSwitchPernr");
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

                // var dateRangeId = this.getView().byId("dateRangeIdH");
                // if (dateRangeId.getValue() != "") {
                //     oFilter.aFilters.push(new Filter("newZoldIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[0]));
                //      oFilter.aFilters.push(new Filter("newZnewIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[1]));
                // }



                // filter binding for Future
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


            // Filter fn for future table based on specific month and year...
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

                // var aFilters3 = [];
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

            handleLiveChange_FullSearch: function (oEvent) {
                // build filter array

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
                    oFilter.aFilters.push(new Filter("Scale", FilterOperator.Contains, searchField3.getValue()));
                }

                var dateRangeId = this.getView().byId("dateRangeId");
                if (dateRangeId.getValue() != "") {
                    oFilter.aFilters.push(new Filter("newZoldIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[0]));
                    oFilter.aFilters.push(new Filter("newZnewIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[1]));
                }

                //Pending search bar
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
                    oFilter.aFilters.push(new Filter("Scale", FilterOperator.Contains, searchField3.getValue()));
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
                    oFilter.aFilters.push(new Filter("Scale", FilterOperator.Contains, searchField3.getValue()));
                }

                var dateRangeId = this.getView().byId("dateRangeIdQ");
                if (dateRangeId.getValue() != "") {
                    oFilter.aFilters.push(new Filter("newZoldIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[0]));
                    oFilter.aFilters.push(new Filter("newZnewIncDate", FilterOperator.Contains, dateRangeId.getValue().split(" - ")[1]));
                }



                // filter binding Current
                var oList = this.getView().byId("idTable1");
                var oBinding = oList.getBinding("rows");
                if (oFilter.aFilters.length > 0) {
                    oBinding.filter(oFilter.aFilters, false);
                } else {
                    oBinding.filter(aFilter1);

                }

                // filter binding Pending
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



            handleLiveChangeName: function (oEvent) {
                // build filter array

                var aFilter = [];
                var sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    aFilter.push(new Filter("Name", FilterOperator.Contains, sQuery));
                }

                // filter binding
                var oList = this.getView().byId("idTable1");
                var oBinding = oList.getBinding("rows");
                oBinding.filter(aFilter);

            },

            handleLiveChangeScale: function (oEvent) {
                // build filter array

                var aFilter = [];
                var sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    aFilter.push(new Filter("Scale", FilterOperator.Contains, sQuery));
                }

                // filter binding
                var oList = this.getView().byId("idTable1");
                var oBinding = oList.getBinding("rows");
                oBinding.filter(aFilter);

            },

            handleLiveChange: function (oEvent) {
                // build filter array

                var aFilter = [];
                var sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    aFilter.push(new Filter("Pernr", FilterOperator.Contains, sQuery));
                }

                // filter binding
                var oList = this.getView().byId("idTable1");
                var oBinding = oList.getBinding("rows");
                oBinding.filter(aFilter);

            },

            //Success fn for future call...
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


            //Payload call fn
            onInitiateReqPress: function (oEvent) {

                var btnId = oEvent.mParameters.id.split('-')[oEvent.mParameters.id.split('-').length - 1];
                if (btnId == 'idInCurrent') {
                    oTable = that.getView().byId("idTable1");
                } else if (btnId == 'idInPending') {
                    oTable = that.getView().byId("idTable1P");
                } else if (btnId == 'idInQualification') {
                    oTable = that.getView().byId("idTable1Q");
                }
                // var oTable = that.getView().byId("idTable1");
                var sindices = oTable.getSelectedIndices();
                var newIndex = "";
                if (sindices.length == 0) {
                    sap.m.MessageBox.error("Please select at least one row.");
                    return;
                }

                var newArray = [];
                newArray.results = [];

                for (var i = 0; i < sindices.length; i++) {
                    newIndex = (oTable.getBinding("rows").aIndices[sindices[i]]);
                    newArray.results.push(oTable.getModel().getData()[newIndex]);
                }

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                // if (sOthersPernr !== "") { //otherPernr
                // sRequestId = "CRE" + oDatTime + sOthersPernr;
                // } else { //pernr
                sReqId = "INC" + oDatTime + sPernr;

                that.data.RequestId = sReqId;
                that.data.ScreenType = sflag;
                that.data.Increment.results = [];


                for (var x = 0; x < newArray.results.length; x++) {
                    newArray.results[x].Status = "A";
                    newArray.results[x].RequestId = sReqId;
                    delete newArray.results[x].nPernr;
                    delete newArray.results[x].newStartDate;
                    delete newArray.results[x].newEndDate;
                    delete newArray.results[x].newZoldIncDate;
                    delete newArray.results[x].newZnewIncDate;
                    delete newArray.results[x].newRevisedIncDt;
                    delete newArray.results[x].newRestorIncDt;
                    delete newArray.results[x].newAppProcDate;
                    delete newArray.results[x].newReqProcDate;


                    that.data.Increment.results.push(newArray.results[x]);

                }



                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);


                oBackEndModel.create(
                    "/HeaderIncrementSet", that.data, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            //Success fn for create call
            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageToast.show("Request Initiated and sent for approval");
                    that.refreshPageFunction();

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },


            // Refresh fn after create call and updating the table
            refreshPageFunction: function (oData) {

                if (semObjId == "#InitiatorOfficer-initiatoroff") {
                    sflag = "INI-OFF-C";
                } else if (semObjId == "#InitiatorAward-initiatoras") {
                    sflag = "INI-AWARD-C";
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

                if (semObjId == "#InitiatorOfficer-initiatoroff") {
                    sflagP = "INI-OFF-P";
                } else if (semObjId == "#InitiatorAward-initiatoras") {
                    sflagP = "INI-AWARD-P";
                }
                // sflagP ="INI-OFF-P";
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
                oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
                    urlParameters: {
                        "$expand": "History"
                    },
                    success: (that._fGetHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },


            //Event fn for specific row selection...
            onItemPress: function (oEvent) {


                var selectedItem = oEvent.getParameter('listItem').getBindingContext().getObject().PERNR;
                if (that.ValueHelpItem == "") {
                    that.ValueHelpItem = selectedItem;
                } else {
                    that.ValueHelpItem = that.ValueHelpItem + "," + selectedItem;
                }

            },


            //Fn for cross app navigation to the leave application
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



            handleValueHelp1: function (oEvent) {
                var sInputValue = oEvent.getSource().getValue(),
                    oView = this.getView();

                // create value help dialog
                if (!this._pValueHelpDialog) {
                    this._pValueHelpDialog = new sap.m.Fragment({
                        id: oView.getId(),
                        name: "zincerreq.Fragment.ValueHelp",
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
                    "zincerreq.Fragment.ValueHelpDialogFilterbarWithSuggestions",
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
