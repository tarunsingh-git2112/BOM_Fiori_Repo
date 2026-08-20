sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zleasreq/model/models",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    'sap/m/Dialog',
    'sap/m/Button',
    'sap/m/Text',
    "sap/m/TextArea",
    'sap/ui/layout/form/SimpleForm',
    "sap/m/library",
    "sap/m/Label",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, History, JSONModel, MessageBox, MessageToast, UploadCollectionParameter, Filter, FilterOperator, Dialog, Button, Text, TextArea, SimpleForm, MobileLibrary, Label) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;
        var that, oDialog1, sPernr, Counter, itemmodel, landlordmodel, Direct, LeasedHistoryLocalMDL, sSelReqID, sSelPernr, sOthersPernr, excelContent = [], sReqid, RentTo, RentFrom, oBackEndModel, LeasedLocalMDL, oAccRej, sAttachment, sProperties, RentHistoryModel;

        return Controller.extend("zleasreq.controller.RequestLeasedQuarter", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Accept",
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                ["idCategory", "idNamebank", "idstate", "idlandmark"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });
            },

            onPressNavBack: function () {
                this.getView().byId("id1").setVisible(true);
                this.getView().byId("id2").setVisible(false);
                this.getView().byId("idRentInfo").setVisible(false);
                // this.getView().byId("idSubmit").setVisible(false);
                // this.getView().byId("idCancel").setVisible(false);
                this.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                this.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                this.getView().getModel("oGlobalModel").setProperty("/Download", false);
                this.getView().byId("idLOPTable").setVisible(false);
                this.getView().byId("idLOPTable1").setVisible(false);
                this.getView().byId("idText").setVisible(false);
                this.getView().byId("idcheck").setVisible(false);
                this.getView().byId("idcheck1").setVisible(false);
                this.getView().byId("idcheck2").setVisible(false);
                this.getView().byId("idRentDateFrom").setVisible(false);
                this.getView().byId("idRentDateTo").setVisible(false);
                this.getView().byId("idAdvamt").setVisible(false);
                this.getView().byId("idAdvamt1").setVisible(false);
                this.getView().byId("idAdvamt2").setVisible(false);
                this.getView().byId("idAdvamt3").setVisible(false);
                this.getView().byId("idCheckBoxDelcare").setVisible(false);
                this.getView().byId("idRentTo").setVisible(false);
                this.getView().byId("idRentFrom").setVisible(false);
                this.getView().byId("id3").setVisible(false);
                this.getView().byId("UploadCollection").setVisible(false);
                this.getView().byId("UploadCollection1").setVisible(false);
                this.getView().byId("text1").setVisible(false);
                this.getView().byId("text2").setVisible(false);
                this.getView().byId("text3").setVisible(false);
                this.getView().byId("id4").setVisible(false);
                // this.getView().byId("ObjectPageSubSection2").setVisible(true);

                var oHistory = History.getInstance();
                var sPreviousHash = oHistory.getPreviousHash();
                if (sPreviousHash !== undefined) {
                    window.history.go(-1);
                }
            },

            onChangeSection: function (oEvent) {
                //hide Cancel History Button
                this.getView().byId("idHistoryBtnCancel").setVisible(false);
                this.getView().byId("idHisTable").removeSelections();
                var oTitle = oEvent.mParameters.section.mProperties.title;
                if (oTitle == "Rent History" || oTitle == "RENT HISTORY") {
                    this.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                    this.getRentHistoryCall();

                }
                if (oTitle == "Request History" || oTitle == "REQUEST HISTORY") {
                    this.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                }

            },

            onAfterRendering: function () {

                this.custattacharray = [];

                this.oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

                //Local Modelonchan
                LeasedLocalMDL = new JSONModel();
                this.getView().setModel(LeasedLocalMDL, "LeasedLocalMDL");
                LeasedLocalMDL.setSizeLimit("10000");

                itemmodel = new sap.ui.model.json.JSONModel();
                itemmodel.setData([]);
                this.getView().setModel(itemmodel, "itemmodel");

                landlordmodel = new sap.ui.model.json.JSONModel();
                landlordmodel.setData([]);
                this.getView().setModel(landlordmodel, "landlordmodel");

                var AttachmentModel = new JSONModel([]);
                AttachmentModel.setData([]);
                this.getView().setModel(AttachmentModel, "AttachmentModel");

                LeasedHistoryLocalMDL = new JSONModel();
                this.getView().setModel(LeasedHistoryLocalMDL, "LeasedHistoryLocalMDL");
                LeasedHistoryLocalMDL.setSizeLimit("10000");

                RentHistoryModel = new JSONModel();
                this.getView().setModel(RentHistoryModel, "RentHistoryModel");
                RentHistoryModel.setSizeLimit("10000");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                sAttachment = [];

                // sPernr = "17192";
                // sPernr = "16987";
                // sPernr = "16893";
                // sPernr = "27751";
                // sPernr = "18835";
                // sPernr = "31094";
                // sPernr = "30579";
                // sPernr = "32756";
                // sPernr = "24532";
                // sPernr = "25801";
                // sPernr = "15211";
                // sPernr = "20827";
                // sPernr = "25646";
                // sPernr = "33343";
                // sPernr = "32470";


                sReqid = "";
                this.getData();
                this.getHistoryCall();

                this.getView().byId("id1").setVisible(true);
                // this.getView().byId("idSubmit").setVisible(false);
                // this.getView().byId("idCancel").setVisible(false);
                this.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                this.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                this.getView().getModel("oGlobalModel").setProperty("/Download", false);
                this.getView().byId("id2").setVisible(false);
                this.getView().byId("idRentInfo").setVisible(false);
                this.getView().byId("idLOPTable").setVisible(false);
                this.getView().byId("idLOPTable1").setVisible(false);
                this.getView().byId("idText").setVisible(false);
                this.getView().byId("idcheck").setVisible(false);
                this.getView().byId("idcheck1").setVisible(false);
                this.getView().byId("idcheck2").setVisible(false);
                // this.getView().byId("idText1").setVisible(false);
                // this.getView().byId("idcheck4").setVisible(false);
                // this.getView().byId("idcheck5").setVisible(false);
                this.getView().byId("idRentDateFrom").setVisible(false);
                this.getView().byId("idRentDateTo").setVisible(false);
                this.getView().byId("idAdvamt").setVisible(false);
                this.getView().byId("idAdvamt1").setVisible(false);
                this.getView().byId("idAdvamt2").setVisible(false);
                this.getView().byId("idAdvamt3").setVisible(false);
                this.getView().byId("idRentTo").setVisible(false);
                this.getView().byId("idRentFrom").setVisible(false);
                this.getView().byId("id3").setVisible(false);
                this.getView().byId("UploadCollection").setVisible(false);
                this.getView().byId("UploadCollection1").setVisible(false);
                this.getView().byId("idCheckBoxDelcare").setVisible(false);
                this.getView().byId("text1").setVisible(false);
                this.getView().byId("text2").setVisible(false);
                this.getView().byId("text3").setVisible(false);
                this.getView().byId("id4").setVisible(false);
                //  this.getView().byId("ObjectPageSection2").setVisible(false);
                this.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                this.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                this.getView().getModel("oGlobalModel").setProperty("/Download", false);


                that.getView().getModel("oGlobalModel").setProperty("/datefrom", false);


                // this.getView().byId("idreq1").setVisible(false);
                var AttachmentModel = new sap.ui.model.json.JSONModel([]);

                var AttachModel = new sap.ui.model.json.JSONModel({
                    DocumentTypes: [
                        {
                            DocumentType: "POA(if Applicable)",
                            EnableDelete: false,
                        },

                        {
                            DocumentType: "Electricity bill or Property tax receipt",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Agreement",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Brokerage Receipt",
                            EnableDelete: false,
                        },
                        {
                            // DocumentType: "Rent Receipt/Acc Statement",
                            DocumentType: "Application of Adv. Rent Reim. & Rent Receipt or Acc Statement",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Security Deposit Receipt or Acc Statement",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Board note(incase of ED,MD and CVO)",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "KYC of landlord(incase of unregistered agreement)",
                            EnableDelete: false,
                        },
                    ],
                });
                this.getView().setModel(AttachModel, "AttachModel");
            },

            onChangedatestart: function (oEvent) {
                if (this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseFrom") > this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseTo")) {
                    this.getView().getModel("LeasedLocalMDL").setProperty("/LeaseTo", '');
                }
                var minDate = new Date(this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseFrom"));
                var minRentDate = new Date(this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseFrom"));
                minDate.setDate(minDate.getDate() + 1);
                this.getView().getModel("oGlobalModel").setProperty("/minDate", minDate);
                this.getView().getModel("oGlobalModel").setProperty("/minRentDate", minRentDate);
            },

            onChangedateend: function (oEvent) {
                if (this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseFrom") > this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseTo")) {
                    this.getView().getModel("LeasedLocalMDL").setProperty("/LeaseTo", '');
                }
                var startDate = this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseFrom");
                var endDate = this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseTo");
                var diff = Math.abs(startDate.getTime() - endDate.getTime());
                // var diffD = Math.ceil(Number(diff) / (1000 * 60 * 60 * 24 * 7 * 4.34524));
                // var diffD = Math.ceil(Number(diff) / (1000 * 60 * 60 * 24 * 7 * 5.4));
                var diffD = Math.ceil(Number(diff) / (1000 * 60 * 60 * 24 * 7 * 4.5));
                var lPeriod = diffD.toString();
                this.getView().getModel("LeasedLocalMDL").setProperty("/LeasePeriod", lPeriod);
                this.getView().getModel("oGlobalModel").setProperty("/maxRentDate", endDate);
            },


            onChangeRentFrom: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("itemmodel").getPath();
                if (this.getView().getModel("itemmodel").getProperty(Path + "/RentFrom") > this.getView().getModel("itemmodel").getProperty(Path + "/RentTo")) {
                    this.getView().getModel("itemmodel").setProperty(Path + "/RentTo", '');
                }
                var minDate1 = new Date(this.getView().getModel("itemmodel").getProperty(Path + "/RentFrom"));
                // var maxDate = this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseFrom");
                minDate1.setDate(minDate1.getDate() + 1);
                this.getView().getModel("oGlobalModel").setProperty("/minDate1", minDate1);
            },

            onChangeRentTo: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("itemmodel").getPath();
                if (this.getView().getModel("itemmodel").getProperty(Path + "/RentFrom") > this.getView().getModel("itemmodel").getProperty(Path + "/RentTo")) {
                    this.getView().getModel("itemmodel").setProperty(Path + "/RentTo", '');
                }
            },

            onChangeRentFrom1: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("LeasedLocalMDL").getPath();

                if (this.getView().getModel("LeasedLocalMDL").getProperty(Path + "/RentPaidFrom") > this.getView().getModel("LeasedLocalMDL").getProperty(Path + "/RentPaidTo")) {
                    this.getView().getModel("LeasedLocalMDL").setProperty(Path + "/RentPaidTo", '');
                }
                var minDate1 = new Date(this.getView().getModel("LeasedLocalMDL").getProperty(Path + "/RentPaidFrom"));
                minDate1.setDate(minDate1.getDate() + 1);
                this.getView().getModel("oGlobalModel").setProperty("/minDate1", minDate1);
            },

            onChangeRentTo1: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("LeasedLocalMDL").getPath();
                if (this.getView().getModel("itemmodel").getProperty(Path + "/RentPaidFrom") > this.getView().getModel("LeasedLocalMDL").getProperty(Path + "/RentPaidTo")) {
                    this.getView().getModel("itemmodel").setProperty(Path + "/RentPaidTo", '');
                }
            },

            onchangeRentDateFrom: function (oEvt) {
                var minDate = new Date(this.getView().getModel("LeasedLocalMDL").getProperty("/RentPaidFrom"));
                // minDate.setDate(minDate.getDate() + 1);
                this.getView().getModel("oGlobalModel").setProperty("/minDate2", minDate);
            },

            onchangeRentDateTo: function (oEvt) {

            },

            onchangerent: function (oEvent) {

                var rentdate = oEvent.mParameters.selected;
                if (rentdate == true) {

                    that.getView().byId("idRentTo").setVisible(true);
                    that.getView().byId("idRentFrom").setVisible(true);
                    that.getView().byId("idRentDateFrom").setVisible(true);
                    that.getView().byId("idRentDateTo").setVisible(true);
                    this.getView().byId("idAdvamt").setVisible(true);
                    this.getView().byId("idAdvamt1").setVisible(true);
                    this.getView().byId("idAdvamt2").setVisible(true);
                    this.getView().byId("idAdvamt3").setVisible(true);
                }
                else {
                    that.getView().byId("idRentTo").setVisible(false);
                    that.getView().byId("idRentFrom").setVisible(false);
                    that.getView().byId("idRentDateFrom").setVisible(false);
                    that.getView().byId("idRentDateTo").setVisible(false);
                    this.getView().byId("idAdvamt").setVisible(false);
                    this.getView().byId("idAdvamt1").setVisible(false);
                    this.getView().byId("idAdvamt2").setVisible(false);
                    this.getView().byId("idAdvamt3").setVisible(false);
                }
            },

            onchangeRemittance: function (oEvent) {

                var Path = oEvent.getSource().getBindingContext("landlordmodel").getPath().split("/")[1];
                var Remit = oEvent.getSource().mProperties.value;

                if (Number(Remit) > 100) {
                    sap.m.MessageBox.warning("You couldn't enter more than 100%");
                    that.getView().getModel("landlordmodel").getData()[Path].Remittance = '';

                }
                if (Remit) {
                    if (isNaN(Remit)) {
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        oEvent.getSource().setValueState("Error");
                        var sMessage = this.oResourceBundle.getText("Please Enter a valid Number");
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                        that.getView().getModel("landlordmodel").getData()[Path].Remittance = '';

                    } else {
                        oEvent.getSource().setValueState("None");
                    }
                }
                // if (Number(Remit) < 100) {
                //     sap.m.MessageBox.warning("You couldn't enter Less than 100%");
                // }
            },

            onChangeBank: function (oEvent) {
                var bank = oEvent.mParameters.value;

                var Path = oEvent.getSource().getBindingContext("landlordmodel").getPath().split("/")[1];
                if (bank == "BOM") {
                    that.getView().byId("idLOPTable1").getModel("landlordmodel").getData()[Path].BankName = "Bank of Maharashtra";
                    that.getView().byId("idLOPTable1").getItems()[Number(Path)].getCells()[6].setEnabled(false);
                    that.getView().getModel("landlordmodel").refresh(true);
                }
                else {
                    that.getView().byId("idLOPTable1").getModel("landlordmodel").getData()[Path].BankName = "";
                    that.getView().byId("idLOPTable1").getItems()[Number(Path)].getCells()[6].setEnabled(true);
                    that.getView().getModel("landlordmodel").refresh(true);
                }
            },

            onPressReqID: function (oEvent) {
                // sap.ui.core.BusyIndicator.hide();
                sReqid = oEvent.getSource().mProperties.text;
                Direct = sReqid.substring(0, 2);
                if (Direct === "LQ") {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("DisplayLQ", {
                        Reqid: sReqid,
                        sPernr: sPernr
                    });
                }
                if (Direct === "VQ") {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("DisplayVQ", {
                        Reqid: sReqid,
                        sPernr: sPernr
                    });
                }
                if (Direct === "UL") {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("DisplayUL", {
                        Reqid: sReqid,
                        sPernr: sPernr
                    });
                }
                if (Direct === "UR") {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("DisplayUR", {
                        Reqid: sReqid,
                        sPernr: sPernr
                    });
                }
            },

            getData: function () {
                oBackEndModel = this.getOwnerComponent().getModel("LeasedOData");
                RentTo = null;
                RentFrom = null;

                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
                }
                that.getView().byId("idreq").setEnabled(true);
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                var oBackEndModel = this.getOwnerComponent().getModel("LeasedOData");
                sap.ui.core.BusyIndicator.show();
                oBackEndModel.read("/HeaderSet(Reqid='" + sReqid + "',Pernr='" + sPernr + "')", {
                    //  filters: aFilters,
                    success: (that._fGetLeasedDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
                // oBackEndModel.read("/itemSet", {
                //     filters: aFilters,
                //     success: (that._fGetitemmodelSuccess),
                //     error: (that._fBackEndInvocationError)
                // });
                // oBackEndModel.read("/LandlordSet", {
                //     filters: aFilters,
                //     success: (that._fGetlandlordmodelSuccess),
                //     error: (that._fBackEndInvocationError)
                // });
            },

            getHistoryCall: function () {

                // sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
                }


                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("LeasedOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HistorySet", {
                    filters: aFilters,
                    success: (that._fGetHistorySuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            getRentHistoryCall: function () {
                // sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
                }


                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("PERNR", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("LeasedOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/Rent_HistorySet", {
                    filters: aFilters,
                    success: (that._fGetRentHistorySuccess),
                    error: (that._fBackEndInvocationError)
                });
            },


            onEligibility: function () {
                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);
                var scity = this.getView().byId("idcity").getValue();


                var oUrlParams = {
                    "Pernr": sPernr,
                    "City": scity
                };

                var oBackEndModel = that.getOwnerComponent().getModel("LeasedOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.callFunction("/EligAmount", {
                    method: "GET",
                    urlParameters: oUrlParams,

                    success: (that._fGetEligibilitySuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetLeasedDataSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    var oBackEndModel = that.getOwnerComponent().getModel("LeasedOData");
                    oBackEndModel.read("/itemSet", {
                        filters: aFilters,
                        success: (that._fGetitemmodelSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                    oBackEndModel.read("/LandlordSet", {
                        filters: aFilters,
                        success: (that._fGetlandlordmodelSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                    that.HData = [];
                    that.HData.push(oData);
                    // that.getView().getModel("LeasedLocalMDL").setProperty("/Header", oData);
                    that.getView().getModel("LeasedLocalMDL").setData(oData);


                    //Removing intial zeros from PF in Header 
                    var HeaderPF1 = that.getView().getModel("LeasedLocalMDL").getProperty("/Pernr");
                    var HeaderPF = HeaderPF1.substring(3, 8);
                    that.getView().getModel("LeasedLocalMDL").setProperty("/Pernr", HeaderPF);

                    Counter = oData.Counter;

                    if (oData.Counter == 0) {
                        that.getView().byId("idStaff").setValue("No application made");
                    }

                    else if (oData.Counter == 99) {
                        that.getView().byId("idwaitinglist").setValue(0);
                        that.getView().byId("idStaff").setValue("Quarter is Already allotted");
                    }
                    else {
                        that.getView().byId("idStaff").setValue("Application is in progess");
                    }
                }
            },
            // OTP Validation 
            //Navigate to Home Page
            onNavToHomePage: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["Shell-home"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        shellHash: "#Shell-home"
                    }
                }));

                var url = window.location.href.split('#')[0] + hash;
                // sap.m.URLHelper.redirect(url, true);
                sap.m.URLHelper.redirect(url);
            },

            OTP: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: '',
                    type: 'Message',
                    content: [
                        new Text({
                            text: 'Validate Captcha and OTP',
                            labelFor: 'sOTP'
                        }),
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Yes,
                        text: 'OK',
                        press: function () {
                            oDialog.destroy();
                            that._fOTPSuccess();
                        }
                    }),
                    endButton: new Button({
                        text: 'Back',
                        press: function () {
                            that.onNavToHomePage();
                            oDialog.destroy();
                            // oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });
                oDialog.open();
            },

            _fOTPSuccess: function () {
                sap.ui.core.BusyIndicator.hide();
                var self = that;
                var oView = self.getView();
                oDialog1 = new Dialog({
                    title: 'Validate your Captcha and OTP',
                    contentWidth: "70%",
                    contentHeight: "70%",
                    content: [
                        new SimpleForm({
                            title: 'Validate your Captcha',
                            layout: "ResponsiveGridLayout",
                            editable: false,
                            labelSpanXL: 3,
                            labelSpanL: 3,
                            labelSpanM: 3,
                            labelSpanS: 12,
                            adjustLabelSpan: true,
                            emptySpanXL: 4,
                            emptySpanL: 4,
                            emptySpanM: 4,
                            emptySpanS: 0,
                            columnsXL: 1,
                            columnsL: 1,
                            columnsM: 1,
                            singleContainerFullSize: false,
                            content: [
                                new TextArea({
                                    editable: false,
                                    id: 'generatecaptcha',
                                }),
                                new Button({
                                    text: 'Refresh',
                                    width: '80%',
                                    id: 'idRefresh',
                                    press: function () {
                                        sap.ui.getCore().byId("idEotp").setVisible(false);
                                        sap.ui.getCore().byId("sOTP").setVisible(false);
                                        sap.ui.getCore().byId("idValidate").setVisible(false);
                                        sap.ui.getCore().byId("captchacheck").setValue("");
                                        var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
                                            "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
                                            "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
                                            "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
                                            "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
                                            "y", "z");
                                        for (var i = 0; i < 6; i++) {
                                            var a = alpha[Math.floor(Math.random() * alpha.length)];
                                            var b = Math.ceil(Math.random() * 10) + "";
                                            var c = alpha[Math.floor(Math.random() * alpha.length)];
                                            var d = alpha[Math.floor(Math.random() * alpha.length)];
                                            var e = Math.ceil(Math.random() * 10) + "";
                                            var f = alpha[Math.floor(Math.random() * alpha.length)];
                                            var g = alpha[Math.floor(Math.random() * alpha.length)];
                                        }
                                        self.code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
                                        self.bCode = self.code.split(" ").join("");
                                        sap.ui.getCore().byId("generatecaptcha").setValue(self.bCode);
                                    }
                                }),
                                new Label({
                                    text: "Please Enter the Captcha"
                                }),
                                new TextArea('captchacheck', {
                                    editable: true,
                                    placeholder: 'Enter Captcha',
                                    liveChange: function () {
                                        $('#captchacheck').on("paste", function (e) {
                                            e.preventDefault();
                                        });
                                    }
                                }),
                                new Button({
                                    text: 'Check',
                                    width: '80%',
                                    id: 'idCheck',
                                    press: function () {
                                        self.Input1 = sap.ui.getCore().byId("generatecaptcha").getValue();
                                        self.Input2 = sap.ui.getCore().byId("captchacheck").getValue();
                                        if (self.Input1 === "") {
                                            sap.m.MessageBox.error("Please enter the captcha");
                                        }
                                        else if (self.Input1 === self.Input2) {
                                            sap.m.MessageBox.success("Enter captcha is correct", {
                                                title: "Success",
                                                actions: [sap.m.MessageBox.Action.OK],
                                                EmphasizedAction: sap.m.MessageBox.Action.OK,
                                                onClose: function (oAction) {
                                                    if (oAction === "OK") {
                                                        sap.ui.getCore().byId("captchacheck").setEditable(false);
                                                        sap.ui.getCore().byId("idCheck").setEnabled(false);
                                                        sap.ui.getCore().byId("idRefresh").setEnabled(false);
                                                        var oBackEndModel = that.getOwnerComponent().getModel("LeasedOData");
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();
                                                        oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='')", {
                                                            success: function (oData, response) {
                                                                sap.ui.core.BusyIndicator.hide();
                                                                sap.ui.getCore().byId("idEotp").setVisible(true);
                                                                sap.ui.getCore().byId("sOTP").setVisible(true);
                                                                sap.ui.getCore().byId("idValidate").setVisible(true);
                                                            }.bind(this),
                                                            error: (that._fBackEndInvocationError2)
                                                        });
                                                    }
                                                }
                                            });
                                        }
                                        else {
                                            sap.m.MessageBox.error("Enter captcha is wrong", {
                                                title: "Error",
                                                actions: [sap.m.MessageBox.Action.OK],
                                                EmphasizedAction: sap.m.MessageBox.Action.OK,
                                                onClose: function (oAction) {
                                                    if (oAction === "OK") {
                                                        sap.ui.getCore().byId("captchacheck").setValue("");
                                                    }
                                                }
                                            });
                                        }
                                    }
                                }),
                                new Label({
                                    text: 'Enter Your OTP',
                                    labelFor: 'otp',
                                    id: 'idEotp',
                                    visible: false
                                }),
                                new TextArea('sOTP', {
                                    width: '100%',
                                    placeholder: 'Enter OTP',
                                    maxLength: 6,
                                    showExceededText: true,
                                    visible: false
                                })
                            ]
                        }),
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Validate,
                        text: 'Validate',
                        id: 'idValidate',
                        visible: false,
                        press: function () {
                            self._sOTP = sap.ui.getCore().byId('sOTP').getValue();
                            if (self._sOTP == "") {
                                sap.m.MessageBox.error("Please the OTP");
                                return;
                            }
                            var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/;
                            var sVal = self._sOTP;
                            if (regex.test(sVal)) {
                                self._sOTP;
                            } else {
                                sap.m.MessageBox.warning("Incorrect OTP", {
                                    title: "Information",
                                    actions: [MessageBox.Action.OK],
                                    emphasizedAction: sap.m.MessageBox.Action.OK,
                                    onClose: function (oAction) {
                                        if (oAction === "OK") {
                                            var url = window.location.href.split('#')[0];
                                            if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                                                window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                                            }
                                            if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                                window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
                                            }
                                        }
                                    }
                                });
                                return;
                            }
                            var oBackEndModel = that.getOwnerComponent().getModel("LeasedOData");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError2)
                            });
                            oDialog1.destroy();
                        }
                    }),

                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            that.onNavToHomePage();
                            oDialog1.destroy();
                        }
                    }),
                    afterClose: function () {
                        oDialog1.destroy();
                    }
                });

                oDialog1.open();
                that.Captcha();
                that.CaptchaCopy();
            },
            Captcha: function () {
                var self = that;
                var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
                    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
                    "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
                    "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
                    "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
                    "y", "z");
                for (var i = 0; i < 6; i++) {
                    var a = alpha[Math.floor(Math.random() * alpha.length)];
                    var b = Math.ceil(Math.random() * 10) + "";
                    var c = alpha[Math.floor(Math.random() * alpha.length)];
                    var d = alpha[Math.floor(Math.random() * alpha.length)];
                    var e = Math.ceil(Math.random() * 10) + "";
                    var f = alpha[Math.floor(Math.random() * alpha.length)];
                    var g = alpha[Math.floor(Math.random() * alpha.length)];
                }
                var code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
                var bCode = code.split(" ").join("");
                sap.ui.getCore().byId("generatecaptcha").setValue(bCode);
            },

            _fupdateOTPSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                if (oData.Status == "X") {
                    that.getData();
                }
                else {
                    sap.m.MessageBox.error("Incorrect OTP", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                var url = window.location.href.split('#')[0];
                                if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                                    window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                                }
                                if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                    window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
                                }
                            }
                        }
                    });
                }
            },

            CaptchaCopy: function () {
                $('#captchacheck').on("paste", function (e) {
                    e.preventDefault();
                });
            },

            _fBackEndInvocationError2: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var Mssg = oData.responseText.slice(72, 101);
                sap.m.MessageBox.error(Mssg, {
                    title: "Error",
                    actions: [sap.m.MessageBox.Action.OK],
                    EmphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.onNavToHomePage();
                            oDialog1.destroy();
                        }
                    }
                });
            },

            _fGetitemmodelSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                // var itemmodel;
                // itemmodel = new JSONModel([]);
                // that.getView().setModel(itemmodel, "itemmodel");
                that.getView().getModel("itemmodel").setData(oData.results);
                that.getView().getModel("itemmodel").updateBindings();
            },

            _fGetlandlordmodelSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                // var landlordmodel;
                // landlordmodel = new JSONModel([]);
                // that.getView().setModel(landlordmodel, "landlordmodel");
                that.getView().getModel("landlordmodel").setData(oData.results);
                that.getView().getModel("landlordmodel").updateBindings();
            },

            _fGetHistorySuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var LeasedHistoryLocalMDL;
                LeasedHistoryLocalMDL = new JSONModel([]);
                that.getView().setModel(LeasedHistoryLocalMDL, "LeasedHistoryLocalMDL");
                that.getView().getModel("LeasedHistoryLocalMDL").setData(oData.results);
                that.getView().getModel("LeasedHistoryLocalMDL").updateBindings();
            },
            _fGetRentHistorySuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("RentHistoryModel").setData(oData.results);
                that.getView().getModel("RentHistoryModel").updateBindings();
            },

            _fGetEligibilitySuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Your Eligibility amount is Rs. " + oData.EligibleAmount + "");
            },

            // OnchangeCB: function (oEvent) {

            //     if (this.getView().byId("idcheck1").getSelected() == true) {
            //         // that.getView().byId("idcheck4").setEnabled(false);
            //     }
            //     else {
            //         that.getView().byId("idcheck4").setEnabled(true);
            //     }

            //     if (this.getView().byId("idcheck4").getSelected() == true) {
            //         that.getView().byId("idcheck1").setEnabled(false);
            //     }
            //     else {
            //         that.getView().byId("idcheck1").setEnabled(true);
            //     }

            //     if (this.getView().byId("idcheck2").getSelected() == true) {
            //         that.getView().byId("idcheck5").setEnabled(false);
            //     }
            //     else {
            //         that.getView().byId("idcheck5").setEnabled(true);
            //     }

            //     if (this.getView().byId("idcheck5").getSelected() == true) {
            //         that.getView().byId("idcheck2").setEnabled(false);
            //     }
            //     else {
            //         that.getView().byId("idcheck2").setEnabled(true);
            //     }

            // },

            onchangeReq: function (oEvent) {
                var key = oEvent.getSource().getSelectedKey();

                if (key === "Leased") {
                    // this.getView().byId("idSubmit").setVisible(true);
                    // this.getView().byId("idCancel").setVisible(true);
                    this.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Download", false);
                    this.getView().byId("id1").setVisible(false);
                    this.getView().byId("id2").setVisible(true);
                    this.getView().byId("idRentInfo").setVisible(true);
                    this.getView().byId("idLOPTable").setVisible(true);
                    // this.getView().byId("idEliTable").setVisible(true);
                    this.getView().byId("idLOPTable1").setVisible(true);
                    this.getView().byId("idText").setVisible(true);
                    this.getView().byId("idcheck").setVisible(true);
                    this.getView().byId("idcheck1").setVisible(true);
                    this.getView().byId("idcheck2").setVisible(true);
                    this.getView().byId("idCheckBoxDelcare").setVisible(true);
                    // this.getView().byId("idText1").setVisible(false);
                    // this.getView().byId("idcheck4").setVisible(true);
                    // this.getView().byId("idcheck5").setVisible(true);
                    this.getView().byId("idRentDateFrom").setVisible(false);
                    this.getView().byId("idRentDateTo").setVisible(false);
                    this.getView().byId("idRentTo").setVisible(false);
                    this.getView().byId("idRentFrom").setVisible(false);
                    this.getView().byId("text1").setVisible(true);
                    this.getView().byId("text2").setVisible(true);
                    this.getView().byId("text3").setVisible(true);
                    this.getView().byId("id3").setVisible(true);
                    this.getView().byId("id4").setVisible(false);
                    this.getView().byId("UploadCollection").setVisible(true);
                    this.getView().byId("UploadCollection1").setVisible(false);
                    this.getView().byId("ObjectPageSection2").setVisible(false);
                    this.getView().getModel("oGlobalModel").setProperty("/Appr1Editable", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Appr2Editable", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Appr3Editable", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Appr5Editable", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Appr4Editable", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Appr6Editable", true);
                } else if (key === "Landlord") {
                    that.getOwnerComponent().getRouter().navTo("EditLandlord");
                } else if (key === "Vacate") {
                    that.getOwnerComponent().getRouter().navTo("VacateLeased");
                } else if (key === "Rentamount") {
                    that.getOwnerComponent().getRouter().navTo("EditRentAmount");
                }
                else {
                    // this.getView().byId("idSubmit").setVisible(false);
                    // this.getView().byId("idCancel").setVisible(false);
                    this.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Cancel", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Download", false);
                    this.getView().byId("id2").setVisible(false);
                    this.getView().byId("idLOPTable").setVisible(false);
                    // this.getView().byId("idEliTable").setVisible(false);
                    this.getView().byId("idLOPTable1").setVisible(false);
                    this.getView().byId("idText").setVisible(false);
                    this.getView().byId("idcheck").setVisible(false);
                    this.getView().byId("idcheck1").setVisible(false);
                    this.getView().byId("idcheck2").setVisible(false);
                    this.getView().byId("idCheckBoxDelcare").setVisible(false);
                    // this.getView().byId("idText1").setVisible(false);
                    // this.getView().byId("idcheck4").setVisible(false);
                    // this.getView().byId("idcheck5").setVisible(false);
                    this.getView().byId("idRentDateFrom").setVisible(false);
                    this.getView().byId("idRentDateTo").setVisible(false);
                    this.getView().byId("idRentTo").setVisible(false);
                    this.getView().byId("idRentFrom").setVisible(false);
                    this.getView().byId("text1").setVisible(false);
                    this.getView().byId("text2").setVisible(false);
                    this.getView().byId("text3").setVisible(false);
                    this.getView().byId("id3").setVisible(false);
                    this.getView().byId("UploadCollection").setVisible(false);
                    this.getView().byId("UploadCollection1").setVisible(false);
                    this.getView().byId("id4").setVisible(false);
                }
            },


            onSubmit: function () {

                var sDecCheck1 = this.getView().byId("idCheckBoxDelcare").getSelected();

                if (sDecCheck1 == false) { //all Declaration check boxes mandatory                 
                    var sMessage = "Please select the Declaration check box.";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }


                var reqtype = this.getView().getModel("LeasedLocalMDL").getProperty("/ReqType");
                // this.validateData();
                var LeasedOData = this.getView().getModel("LeasedLocalMDL").getProperty("/");
                LeasedOData.Counter = Number(LeasedLocalMDL.oData.Counter);

                if (LeasedOData.LeaseFrom == null) {
                    var sMessage = "Please enter Lease Start Date as Per Agreement.";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }
                if (LeasedOData.LeaseTo == null || LeasedOData.LeaseTo == "") {
                    var sMessage = "Please enter Lease End Date as Per Agreement.";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }

                if (LeasedOData.Landlord == "" || LeasedOData.FlatNumber == "" || LeasedOData.AddressOfFlat == "" || LeasedOData.Landmark == "" || LeasedOData.City == "" || LeasedOData.State == "" || LeasedOData.Pincode == "") {
                    var sMessage = "Please Enter all the mandatory fields.";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }

                if (LeasedOData.CityCategory == "") {
                    var sMessage = "Please Enter the City Category fields.";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }
                var oSTableData = this.getView().getModel("itemmodel").getProperty("/");
                var oSTableDatalandlord = this.getView().getModel("landlordmodel").getProperty("/");
                if (reqtype === "Landlord") {
                    for (let i = 0; i < oSTableDatalandlord.length; i++) {
                        var TableRowlandlord = oSTableDatalandlord[i];
                        if ((TableRowlandlord.Remittance == '') || (TableRowlandlord.Remittance == undefined)) {
                            var sMessage = "Please enter Remittance";
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                            return;
                        }
                    }
                } else if (reqtype === "Leased") {

                    if (oSTableData.length > 0) {
                        for (let i = 0; i < oSTableData.length; i++) {
                            if (i == 0) {
                                var TableRow = oSTableData[i];
                                if (TableRow.RentFrom == null ||
                                    TableRow.RentTo == null ||
                                    TableRow.Rent == '' ||
                                    TableRow.Deposit == '' ||
                                    TableRow.Brokerage == '') {
                                    var sMessage = "Please enter Rent Table details.";
                                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                        .length;
                                    sap.m.MessageBox.error(sMessage, {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    });
                                    return;
                                }
                                // if (TableRow.RentFrom == null ||
                                //     TableRow.RentTo == null ||
                                //     TableRow.Rent == '' ||
                                //     TableRow.Maintenance == '' ||
                                //     TableRow.Deposit == '' ||
                                //     TableRow.Brokerage == '') {
                                //     var sMessage = "Please enter Rent Table details.";
                                //     var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                //         .length;
                                //     sap.m.MessageBox.error(sMessage, {
                                //         styleClass: bCompact ? "sapUiSizeCompact" : "",
                                //     });
                                //     return;
                                // }
                            }
                            else {
                                var TableRow = oSTableData[i];
                                if (TableRow.RentFrom == null ||
                                    TableRow.RentTo == null ||
                                    TableRow.Rent == ''
                                ) {
                                    var sMessage = "Please enter Rent Table details.";
                                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                        .length;
                                    sap.m.MessageBox.error(sMessage, {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    });
                                    return;
                                }
                            }

                        }
                    }
                    else {
                        var sMessage = "Please enter Rent Table details.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }
                    if (oSTableDatalandlord.length > 0) {
                        for (let i = 0; i < oSTableDatalandlord.length; i++) {
                            var TableRowlandlord = oSTableDatalandlord[i];
                            if (TableRowlandlord.Name == '' ||
                                TableRowlandlord.Pan == '' ||
                                TableRowlandlord.BankAccount == '' ||
                                TableRowlandlord.BankName == '' ||
                                TableRowlandlord.Branch == '' ||
                                TableRowlandlord.AccountType == '' ||
                                TableRowlandlord.IfscCode == '' ||
                                TableRowlandlord.Remittance == '') {
                                var sMessage = "Please enter LandLord Table details.";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                        }
                    }
                    else {
                        var sMessage = "Please enter Leasehold Property details.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }
                    // for (let i = 0; i < oSTableDatalandlord.length; i++) {
                    //     var TableRowlandlord = oSTableDatalandlord[i];
                    //     if ((TableRowlandlord.Remittance == '') || (TableRowlandlord.Remittance == undefined)) {
                    //         var sMessage = "Please enter Remittance fields.";
                    //         var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                    //             .length;
                    //         sap.m.MessageBox.error(sMessage, {
                    //             styleClass: bCompact ? "sapUiSizeCompact" : "",
                    //         });
                    //         return;
                    //     }
                    // }

                    var data = this.getView().getModel("AttachModel").getData();

                    for (var i in data.DocumentTypes) {
                        if (i < (data.DocumentTypes.length)) {
                            if (data.DocumentTypes[i].DocumentType == "Agreement") {
                                if (!data.DocumentTypes[i].FileName) {
                                    var sMessage =
                                        "Please attach the " +
                                        data.DocumentTypes[i].DocumentType;
                                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                        .length;
                                    sap.m.MessageBox.error(sMessage, {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    });
                                    return;
                                }
                            }
                            if (data.DocumentTypes[i].DocumentType == "Brokerage Receipt" && oSTableData[0].Brokerage != "0" && oSTableData[0].Brokerage != "0.00") {
                                if (!data.DocumentTypes[i].FileName) {
                                    var sMessage =
                                        "Please attach the " +
                                        data.DocumentTypes[i].DocumentType;
                                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                        .length;
                                    sap.m.MessageBox.error(sMessage, {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    });
                                    return;
                                }
                            }
                        }
                    }

                }
                this.onCreate();
            },

            validateData: function () {
                var flag = false;

                ["idname", "idaddress", "idhouse", "idlandmark", "idcity", "idstate", "idpincode", "idCategory"].every(function (item) {

                    if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {

                        that.getView().byId(item).setValueState("Error");

                        var sMessage = that.oResourceBundle.getText("Please Enter all the mandatory fields");

                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;

                        sap.m.MessageBox.error(

                            sMessage, {

                            styleClass: bCompact ? "sapUiSizeCompact" : ""

                        });

                        flag = true;

                        return false;
                    } else {
                        return true;
                    }
                });
            },


            onChangedate: function (oEvent) {
                if (oEvent.getSource().getValue()) {
                    oEvent.getSource().setValueState("None");
                }
            },

            onCreate: function () {

                var sPfNo = this.getView().getModel("LeasedLocalMDL").getProperty("/Pernr");
                var LeasedOData = this.getView().getModel("LeasedLocalMDL").getProperty("/");

                if (Counter == 99) {
                    var sMessage = "Already Quarter is Allotted you couldn't Claim for Lease Quarter";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }
                // if (LeasedOData.LeaseFrom == null) {
                //     var sMessage = "Please enter Lease End Date as Per Agreement.";
                //     var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                //         .length;
                //     sap.m.MessageBox.error(sMessage, {
                //         styleClass: bCompact ? "sapUiSizeCompact" : "",
                //     });
                //     return;
                // }
                // if(LeasedOData.Landlord== "" || LeasedOData.FlatNumber=="" || LeasedOData.AddressOfFlat == "" || LeasedOData.Landmark == "" || LeasedOData.City == "" ||LeasedOData.State == ""|| LeasedOData.Pincode == "" ){
                //     var sMessage = "Please Enter all the mandatory fields.";
                //     var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                //         .length;
                //     sap.m.MessageBox.error(sMessage, {
                //         styleClass: bCompact ? "sapUiSizeCompact" : "",
                //     });
                //     return;
                // }
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                sReqid = "LQ" + oDatTime + sPfNo;
                this.ReqId = sReqid;

                that.HData[0].Reqid = this.ReqId;
                sap.ui.core.BusyIndicator.show();

                // check box validate

                if (that.getView().byId("idcheck").getSelected() == true) {
                    this.HData[0].RentPaid = 'X';

                } if (that.getView().byId("idcheck1").getSelected() == true) {
                    this.HData[0].SecurityPaid = 'X';

                } if (that.getView().byId("idcheck2").getSelected() == true) {
                    this.HData[0].BrokeragePaid = 'X';

                }
                // if (that.getView().byId("idcheck4").getSelected() == true) {
                //     this.HData[0].AdvSecurity = 'X';
                // }
                // if (that.getView().byId("idcheck5").getSelected() == true) {
                //     this.HData[0].AdvBrokerage = 'X';
                // }

                //Attachments
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";
                //Remove deleted Attachments
                var UI_items = oUploadCollection.getItems();
                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("AttachmentModel");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                for (var k in oModelData) {
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "dd.MM.yyyy",
                    });
                    var oFormatTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "HH:mm:ss",
                    });
                    var oDate = oFormatDate.format(oDatTime1);
                    var oTime = oFormatTime.format(oDatTime1);
                    var aAttachObj = {
                        // Pernr: Pernr,
                        ReqId: this.ReqId,
                        FileName: oModelData[k].Fname,
                        Value: oModelData[k].Fdata,
                        MimeType: oModelData[k].MimeType,
                        // FileType: "REQUESTOR",
                        FileType: oModelData[k].DocType,
                    };
                    aFinalAttachArray.push(aAttachObj);
                }

                LeasedOData.HeaderToAttach = aFinalAttachArray;
                LeasedOData.HeaderToLandlord = this.getView().getModel("landlordmodel").getData();
                LeasedOData.HeaderToItem = this.getView().getModel("itemmodel").getData();



                var oBackEndModel = this.getOwnerComponent().getModel("LeasedOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/HeaderSet", LeasedOData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            _fBackEndInvocationError: function (oError, response) {

                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idreq").setEnabled(false);

                try {
                    sMsg = JSON.parse(oError.responseText).error.message.value;
                } catch (e) {
                    var sMsg = $(oError.responseText).find('message').first().text();
                };
                sap.m.MessageBox.error(sMsg);

            },

            onValueHelpWithSuggestionsRequested: function () {
                alert("so and so");
            },

            onchangepan: function (oEvent) {
                var regex = /^[0-9a-zA-Z]+$/;
                var span = oEvent.getSource().getValue();
                if (regex.test(span)) {
                    oEvent.getSource().setValue(span);
                }
                else {
                    oEvent.getSource().setValue("");
                }
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idreq").setEnabled(true);
                // that.getView().byId("idSubmit").setEnabled(true);
                // that.getView().byId("idCancel").setEnabled(true);
                var sMessage = oData.Message;
                // var sMessage = "Request " + this.ReqId + " has been submitted and sent for approval";
                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                sap.m.MessageBox.show(
                    sMessage, {
                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                    actions: [sap.m.MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            // this.getHistoryCall();
                            that.onCancel();
                            that.onPressNavBack();
                        }
                    }
                },
                );
                // this.getHistoryCall();
                // this.onCancel();
                // this.onPressNavBack();
            },


            // Cancel Button Function
            onCancel: function () {
                this.getView().byId("idleasedate").setValue("");
                this.getView().byId("idleasetodate").setValue("");
                this.getView().byId("idmonths").setValue("");
                this.getView().byId("idname").setValue("");
                this.getView().byId("idcarpet").setValue("");
                this.getView().byId("idaddress").setValue("");
                this.getView().byId("idhouse").setValue("");
                this.getView().byId("idSociety").setValue("");
                this.getView().byId("idlandmark").setValue("");
                this.getView().byId("idcity").setValue("");
                this.getView().byId("idstate").setValue("");
                this.getView().byId("idpincode").setValue("");
                this.getView().byId("idRentDateFrom").setValue("");
                this.getView().byId("idRentDateTo").setValue("");
                this.getView().byId("idCategory").setValue("");
                // this.getView().byId("idEliTable").removeAllItems();
                // this.getView().byId("idLOPTable").removeAllItems();
                // this.getView().byId("idLOPTable1").removeAllItems();
                this.getView().getModel("itemmodel").setProperty("/");
                this.getView().getModel("landlordmodel").setProperty("/");
                this.getView().byId("idAddLOP").setEnabled(true);
                this.getView().byId("idcheck").setSelected(false);
                this.getView().byId("idcheck1").setSelected(false);
                this.getView().byId("idcheck2").setSelected(false);
                this.getView().byId("idCheckBoxDelcare").setSelected(false);
                this.getView().getModel("AttachmentModel").setData([]);

                var attachData = this.getView().getModel("AttachModel").getData();
                for (var i in attachData.DocumentTypes) {
                    attachData.DocumentTypes[i].FileName = "";
                    attachData.DocumentTypes[i].EnableDelete = false;
                    attachData.DocumentTypes[i].EnableAttach = true;
                }
                this.getView().getModel("AttachModel").setData(attachData);
            },

            //Event triggered on click of Switch user link at Header
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                        "zleasreq.Fragment.SwitchUserCase", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", "");
                this._idOpenDialogSwitchUser.open();
            },

            //Event triggered on Switch user Dialog OK button is triggered
            onPressOKSwitchUser: function (oEvent) {
                var otherUser = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
                if (otherUser) {
                    //Internal method to call the API and display the data.
                    this._fnDisplayOtherPernr(otherUser);
                    //clear the data and destroy the dialog
                    sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this._idOpenDialogSwitchUser.destroy();
                    this._idOpenDialogSwitchUser = null;
                } else {
                    this._idOpenDialogSwitchUser.close();
                }
            },

            //Other Pernr Logic (internal function)
            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPernr = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    // this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            resetPageData: function () {
                // sRequestId = "";
                oBackEndModel = this.getOwnerComponent().getModel("LeasedOData");
                // sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    this.getData();
                    this.getHistoryCall();
                }

            },

            //Event triggered on click on cancel at Switch user Dialog
            onPressCancelSwitchUser: function () {
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;
            },

            onAddLOPItem: function (oEvent) {
                var Model = this.getView().getModel("itemmodel").getData();
                if (Model === undefined) {
                    this.getView().getModel("itemmodel").setData([]);
                }
                // if (msg == undefined) {
                var Model = this.getView().getModel("itemmodel").getData();
                Model.push({
                    RentFrom: null,
                    RentTo: null,
                    Rent: "",
                    Deposit: "0",
                    Maintenance: "0",
                    Brokerage: "0"
                });
                this.getView().getModel("itemmodel").setData(Model);

                var oTableColumn = this.getView().byId("idLOPTable");
                var row = oTableColumn.mAggregations.items;
                for (var r = 0; r < row.length; r++) {
                    if (r == 0) {
                        // do nothing
                    } else if ((r == 1 || r == 2)) {
                        oTableColumn.mAggregations.items[r].mAggregations.cells[4].mProperties.editable = false;
                        oTableColumn.mAggregations.items[r].mAggregations.cells[5].mProperties.editable = false;
                    }
                }
                if (Model.length == 3) {
                    this.getView().byId("idAddLOP").setEnabled(false);
                }
            },

            onDeleteLOPItem: function (oEvent) {
                var selectedItem = this.getView().byId("idLOPTable").getSelectedItem().getBindingContext("itemmodel").getPath().split("/")[1];
                var oModel = this.getView().getModel("itemmodel");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel("itemmodel").setData(oData);

                var Model = this.getView().getModel("itemmodel").getData();
                if (Model.length < 3) {
                    this.getView().byId("idAddLOP").setEnabled(true);
                }
            },

            onAddLOPItems: function (oEvent) {
                var Model = this.getView().getModel("landlordmodel").getData();
                if (Model === undefined) {
                    this.getView().getModel("landlordmodel").setData([]);
                }
                var Model = this.getView().getModel("landlordmodel").getData();
                var Slno = this.getView().getModel("landlordmodel").getData().length + 1;
                Model.push({
                    Slno: Slno,
                    StartDate: null,
                    EndDate: null,
                    Name: "",
                    Address: "",
                    BankAccount: "",
                    BankName: "",
                    Branch: "",
                    AccountType: "",
                    Pan: "",
                    IfscCode: "",
                    Remittance: ""
                });
                this.getView().getModel("landlordmodel").setData(Model);

            },

            onDeleteLOPItems: function (oEvent) {
                var selectedItem = this.getView().byId("idLOPTable1").getSelectedItem().getBindingContext("landlordmodel").getPath().split("/")[1];
                var oModel = this.getView().getModel("landlordmodel");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                for (var i = 0; i < oData.length; i++) {
                    oData[i].Slno = i + 1;
                }
                this.getView().getModel("landlordmodel").setData(oData);
                this.getView().byId("idLOPTable1").getSelectedItem().setSelected(false);
            },

            onchangenumber: function (oEvent) {
                var value = oEvent.getSource().getValue();
                if (value) {
                    if (isNaN(value)) {
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        oEvent.getSource().setValueState("Error");
                        var sMessage = this.oResourceBundle.getText("Please Enter a valid Number");
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                    } else {
                        oEvent.getSource().setValueState("None");
                    }
                }
            },

            onchangename: function (oEvent) {
                var regex = /^[ A-Za-z]+$/;
                var span = oEvent.getSource().getValue();
                if (span) {
                    if (regex.test(span)) {
                        oEvent.getSource().setValue(span);
                        oEvent.getSource().setValueState("None");
                    } else {
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        oEvent.getSource().setValueState("Error");
                        var sMessage = this.oResourceBundle.getText("Enter a valid Text");
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });

                    }
                }

            },

            validateAttachments: function () {
                var data = this.getView().getModel("AttachModel").getData();
                var flag = false;
                for (var i in data.DocumentTypes) {
                    if (i < (data.DocumentTypes.length)) {
                        if (!data.DocumentTypes[i].FileName) {
                            flag = true;
                            var sMessage =
                                "Please attach the " +
                                data.DocumentTypes[i].DocumentType;
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                            break;
                        }
                    }
                }
                if (flag === false) {
                    return true;
                }
                else return false;
            },

            onFileDeleted: function (oEvent) {
                this.deleteItemById(oEvent.getParameter("documentId"));
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                if (cFiles > 0) {
                    oUploadCollection.upload();
                }
            },

            onUploadComplete: function (oEvent) {
                var FileName = oEvent.getParameter("files")[0].fileName;
                var oUploadCollection = this.getView().byId("UploadCollection");
                for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                    if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                        oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                        break;
                    }
                }
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },

            onPressAttach: function (oEvent) {
                // debugger;
                this.doctype = oEvent
                    .getSource()
                    .getBindingContext("AttachModel")
                    .getObject().DocumentType;
                this.path = oEvent
                    .getSource()
                    .getBindingContext("AttachModel")
                    .getPath();
                var Atachflag = this.getView()
                    .getModel("AttachModel")
                    .getProperty(this.path).Attach;
                if (Atachflag === "true") {
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error("Allow only one Attachment", {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }

                if (!this._AttacmentDialog) {
                    this._AttacmentDialog = sap.ui.xmlfragment(
                        "Attach",
                        "zleasreq.Fragment.CustomAttachments",
                        this
                    );
                    this.getView().addDependent(this._AttacmentDialog);
                }
                this._AttacmentDialog.open();
            },

            handleCloseAttachments: function () {
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();
            },
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },
            onDeleteFile: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("AttachModel").getPath();
                var selActData = path.split("/")[1];
                var accModel = this.getView().getModel("AttachmentModel");
                var accData = accModel.getData();
                for (var i in accData) {
                    var name = this.getView().getModel("AttachModel").getProperty(path + "/FileName");
                    if (accData[i].Fname === name) {
                        accData.splice(i, 1);
                    }
                }
                this.getView().getModel("AttachModel").setProperty(path + "/FileName", "");
                this.getView().getModel("AttachModel").setProperty(path + "/EnableDelete", false);
                this.getView().getModel("AttachModel").setProperty(path + "/EnableAttach", true);

            },
            onChangeFile: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                excelContent = [];
                that = this;
                if (
                    window.File &&
                    window.FileReader &&
                    window.FileList &&
                    window.Blob
                ) {
                    this.handleFileSelect(oEvent);
                } else {
                }

            },
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel",
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent =
                    oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg =
                            "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information",
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                excelContent = [];
                that = this;
                if (
                    window.File &&
                    window.FileReader &&
                    window.FileList &&
                    window.Blob
                ) {
                    this.handleFileSelect(oEvent);
                } else {
                }
            },
            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    var fname = file.name;
                    var ftype = file.type;
                    if (ftype === "image/jpeg") {
                        ftype1 = ".JPG";
                    } else if (
                        ftype ===
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    ) {
                        ftype1 = ".xlsx";
                    } else if (ftype === "application/kswps") {
                        ftype1 = ".PDF";
                    } else {
                        ftype1 = ftype;
                    }
                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        // debugger;
                        var xfdata = {
                            Linum: Linum.toString(),
                            Fname: fname.toString(),
                            Ftype: ftype1.toString(),
                            Fdata: base64,
                            MimeType: ftype,
                            DocType: that.doctype
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("AttachmentModel");
                        var oModelData = oModel.getData();
                        oModelData.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger("onload");
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;
                }
            },

            handleSaveAttachments: function (oEvent) {
                this.custattacharray.push({
                    path: this.path,
                });
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                var Data = oUploadCollection.FUEl.files[0];

                var oDataModel = this.getView().getModel();

                var attachments = [];
                attachments.push(Data);

                var Pernr = this.getView().getModel("LeasedLocalMDL").getProperty("/Pernr");
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();

                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/FileName", attachments[0].name);

                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/EnableDelete", true);
                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/EnableAttach", false);
            },

            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("LeasedOData");
                var oModelData = oModel.getData();
                var iLength = oModelData.Attachment.length;
                for (var k = 0; k < iLength; k++) {
                    var p = 0;
                    // Header Slug
                    var oCustomerHeaderSlug = new UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                    var that = this;
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachment[k].FileContent.name;
                    this.slug = sPernr + "|" + oModelData.Attachment[k].FileContent.name + "|" + this.ReqId;
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: oModelData.Attachment[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            // if (iLength === p) {
                            sap.ui.core.BusyIndicator.hide();
                            oModelData.Attachment = [];
                            // MessageToast.show("Uploaded successfully");
                            // }
                        },
                        error: function (e) {
                            sap.ui.core.BusyIndicator.hide();
                            var o = new DOMParser;
                            var a = o.parseFromString(e.responseText, "application/xml");
                            MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            d.getView().getModel("LeasedOData").refresh(true);
                        }
                    })
                }
            },

            // //History - Selection of item from History Table
            onSelRow: function (oEvent) {
                var sSelItem = oEvent.getParameters("selectedItem").listItem.getBindingContext("LeasedHistoryLocalMDL").getObject();
                sSelReqID = sSelItem.Reqid;
                sSelPernr = sSelItem.Pernr;
                if (sSelItem.ReqStatus == "PENDING") { //Pending
                    // this.getView().byId("idHistoryBtnCancel").setVisible(true);
                    this.getView().getModel("oGlobalModel").setProperty("/Cancel", true);

                } else {
                    // this.getView().byId("idHistoryBtnCancel").setVisible(false);
                    this.getView().getModel("oGlobalModel").setProperty("/Cancel", false);

                }
                if (sSelItem.ReqStatus == "APPROVED") {
                    // this.getView().byId("idAttachmentBtnCancel").setVisible(true);
                    this.getView().getModel("oGlobalModel").setProperty("/Download", true);
                } else {
                    // this.getView().byId("idAttachmentBtnCancel").setVisible(false);
                    this.getView().getModel("oGlobalModel").setProperty("/Download", false);
                }
            },

            //History - Cancellation of Request
            onPressHistoryCancel: function () {

                var dialog = new Dialog({
                    title: 'Confirmation',
                    type: 'Message',
                    content: new Text({ text: 'Are you sure you want to cancel the request?' }),
                    beginButton: new Button({
                        type: ButtonType.Emphasized,
                        text: 'Submit',
                        press: function () {
                            var oACADHistData = {};
                            oACADHistData.Reqid = sSelReqID;
                            var oBackEndModel = that.getOwnerComponent().getModel("LeasedOData");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.remove("/HeaderSet(Reqid='" + sSelReqID + "',Pernr='" + sSelPernr + "')", {

                                success: (that._fCancelHistorySuccess),
                                error: (that._fBackEndInvocationError)
                            });
                            // MessageToast.show('Cancellation Request - sent for approval!');
                            dialog.close();
                        }
                    }),
                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            dialog.close();
                        }
                    }),
                    afterClose: function () {
                        dialog.destroy();
                    }
                });

                dialog.open();
            },
            _fCancelHistorySuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idHistoryBtnCancel").setVisible(false);
                that.getView().getModel("LeasedHistoryLocalMDL").updateBindings();
                that.getHistoryCall();
            },

            // Download Letter
            onPressAttachmentDownload: function () {
                var oACADHistData = {};
                oACADHistData.Reqid = sSelReqID;
                window.open("/sap/opu/odata/sap/ZLQ_LEASE_QUARTER_REQ_SRV/AttachSet(ReqId='" + sSelReqID + "',FileType='ALLOTMENTLETTER',FileName='')/$value");
            },

        });
    });