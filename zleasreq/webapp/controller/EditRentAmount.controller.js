sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zleasreq/model/models",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, History, JSONModel, MessageBox, MessageToast, UploadCollectionParameter, Filter, FilterOperator) {
        "use strict";
        var that, sPernr, Counter, itemmodel, landlordmodel, Direct, sReqId, LeasedHistoryLocalMDL, sOthersPernr, sReqid, oBackEndModel, LeasedLocalMDL, excelContent = [], oServiceModel;

        return Controller.extend("zleasreq.controller.EditRentAmount", {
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
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("EditRentAmount").attachPatternMatched(this._onObjectMatched, this);

                LeasedLocalMDL = new JSONModel();
                this.getView().setModel(LeasedLocalMDL, "LeasedLocalMDL");
                LeasedLocalMDL.setSizeLimit("10000");

                landlordmodel = new JSONModel([]);
                this.getView().setModel(landlordmodel, "landlordmodel");
                landlordmodel.setSizeLimit("10000");

                itemmodel = new JSONModel([]);
                this.getView().setModel(itemmodel, "itemmodel");
                itemmodel.setSizeLimit("10000");

                LeasedHistoryLocalMDL = new JSONModel();
                this.getView().setModel(LeasedHistoryLocalMDL, "LeasedHistoryLocalMDL");
                LeasedHistoryLocalMDL.setSizeLimit("10000");

                var obj = {
                    "Attachment": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel("LeasedOData");

            },
            onAfterRendering: function () {

                this.getView().byId("id1").setVisible(false);
                this.getView().byId("id4").setVisible(false);
                this.getView().byId("text1").setVisible(true);
                this.getView().byId("text2").setVisible(true);
                this.getView().byId("text3").setVisible(true);

                this.getView().byId("UploadCollection").setVisible(false);

                // this.getView().byId("UploadCollection1").setVisible(true);


                this.getView().getModel("oGlobalModel").setProperty("/Appr1Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr2Editable", true);
                this.getView().getModel("oGlobalModel").setProperty("/Appr3Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr5Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr4Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr6Editable", false);
                // this.getView().getModel("oGlobalModel").setProperty("/Appr7Editable", false);

            },

            _onObjectMatched: function (oEvent) {

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "16893";
                // sPernr = "16987"
                // sPernr = "25801"
                // sPernr = "32756";
                // sPernr = "16848";
                // sPernr = "15211";
                // sPernr = "32470";


                sReqid = "";
                this.getData();
                this.getHistoryCall();
                this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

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


            onNavigate: function (oEvent) {
                var SelText = oEvent.getParameters().section.getTitle();
                if (SelText === "Request History") {
                    // this.getView().byId("idSubmit").setVisible(false);
                    // this.getView().byId("idCancel").setVisible(false);
                    this.getView().getModel("oGlobalModel").setProperty("/Submit", false);

                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

                }
            },

            onPressNavBack: function () {
                // this.getOwnerComponent().getRouter().navTo("RequestLeasedQuarter");
                this.getView().byId("id1").setVisible(true);
                // this.getView().byId("id1").setValue("");
                // this.getView().byId("idPrevious").setVisible(false);
                this.getView().byId("idSubmit").setVisible(false);
                this.getView().byId("idCancel").setVisible(false);
                this.getView().byId("id2").setVisible(false);
                this.getView().byId("text1").setVisible(false);
                this.getView().byId("idMessageupload").setVisible(false);

                this.getView().byId("idLOPTable").setVisible(false);
                this.getView().byId("idLOPTable1").setVisible(false);
                // this.getView().byId("idcheck").setVisible(false);
                this.getView().byId("id3").setVisible(false);
                this.getView().byId("UploadCollection").setVisible(false);
                this.getView().byId("UploadCollection1").setVisible(false);
                this.getView().byId("text2").setVisible(false);
                this.getView().byId("text3").setVisible(false);

                this.getView().byId("id4").setVisible(false);
                this.getView().byId("ObjectPageSubSection2").setVisible(true);

                var oHistory = History.getInstance();
                var sPreviousHash = oHistory.getPreviousHash();
                if (sPreviousHash !== undefined) {
                    window.history.go(-2);
                }
            },

            getData: function () {
                oBackEndModel = this.getOwnerComponent().getModel("LeasedOData");
                sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
                }
                //Displaying Header details
                oBackEndModel.read("/HeaderSet(Reqid='" + sReqid + "',Pernr='" + sPernr + "')", {
                    success: (that._fGetHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.HData = [];
                that.HData.push(oData);
                that.getView().getModel("LeasedLocalMDL").setData(oData);

                Counter = oData.Counter;


                if (oData.Counter == "0") {
                    that.getView().byId("idStaff").setValue("No application made");
                }

                else if (oData.Counter == "99") {
                    that.getView().byId("idwaitinglist").setValue(0);
                    that.getView().byId("idStaff").setValue("Quarter is Already allotted");
                }
                else {
                    that.getView().byId("idStaff").setValue("Application is in progess");
                }

                var aFiltersRequ = [];
                aFiltersRequ.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                oBackEndModel = that.getOwnerComponent().getModel("LeasedOData");
                oBackEndModel.read("/LandlordSet()", {
                    filters: aFiltersRequ,
                    success: (that._fGetlandlordmodelSuccess),
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/itemSet()", {
                    filters: aFiltersRequ,
                    success: (that._fGetitemmodelSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // oBackEndModel.read("/HistorySet", {
                //     filters: aFiltersRequ,
                //     success: (that._fGetHistorySuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("LeasedLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("LeasedLocalMDL").setProperty("/Pernr", HeaderPF);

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


            _fGetlandlordmodelSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("landlordmodel").setData(oData.results);
                that.getView().getModel("landlordmodel").updateBindings();

            },

            _fGetitemmodelSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("itemmodel").setData(oData.results);
                that.getView().getModel("itemmodel").updateBindings();

                if (oData.results[0]) {
                    that.getView().getModel("itemmodel").getData()[0].Rent = "";
                    that.getView().getModel("itemmodel").getData()[0].Maintenance = "0.00";
                    that.getView().getModel("itemmodel").getData()[0].Deposit = "0.00";
                    that.getView().getModel("itemmodel").getData()[0].Brokerage = "0.00";
                    that.getView().getModel("itemmodel").getData()[0].RentFrom = null;
                    that.getView().getModel("itemmodel").getData()[0].RentTo = null;
                }
                if (oData.results[1]) {
                    that.getView().getModel("itemmodel").getData().splice(1, 1);
                }
                if (oData.results[2]) {
                    that.getView().getModel("itemmodel").getData().splice(1, 1);
                }
                // for (let i = 0; i < itemmodel.oData.length; i++) {
                //     if (oData.results[0]) {
                //         that.getView().getModel("itemmodel").getData()[0].Rent = "";
                //         that.getView().getModel("itemmodel").getData()[0].Maintenance = "0.00";
                //         that.getView().getModel("itemmodel").getData()[0].RentFrom = null;
                //         that.getView().getModel("itemmodel").getData()[0].RentTo = null;
                //     }
                //     if (oData.results[3]) {
                //         that.getView().getModel("itemmodel").getData().splice(i, 1);
                //     }
                // }

                that.getView().getModel("itemmodel").refresh(true);
            },

            _fGetHistorySuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var LeasedHistoryLocalMDL;
                LeasedHistoryLocalMDL = new JSONModel([]);
                that.getView().setModel(LeasedHistoryLocalMDL, "LeasedHistoryLocalMDL");
                that.getView().getModel("LeasedHistoryLocalMDL").setData(oData.results);
                that.getView().getModel("LeasedHistoryLocalMDL").updateBindings();
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idreq").setEnabled(false);
                // that.getView().byId("idSubmit").setEnabled(false);
                // that.getView().byId("idCancel").setEnabled(false);
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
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
                this.getView().getModel("LeasedLocalMDL").setProperty("/LeaseTo", '');
                this.getView().getModel("LeasedLocalMDL").setProperty("/LeasePeriod", "");


            },

            onChangedateend: function (oEvent) {
                if (this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseFrom") > this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseTo")) {
                    this.getView().getModel("LeasedLocalMDL").setProperty("/LeaseTo", '');
                }
                var startDate = this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseFrom");
                var endDate = this.getView().getModel("LeasedLocalMDL").getProperty("/LeaseTo");
                var diff = Math.abs(startDate.getTime() - endDate.getTime());
                var diffD = Math.ceil(Number(diff) / (1000 * 60 * 60 * 24 * 7 * 4.34524));
                // var diffD = Math.ceil(Number(diff) / (1000 * 60 * 60 * 24 * 7 * 5));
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

            onAddLOPItem: function (oEvent) {
                var Model = this.getView().getModel("itemmodel").getData();
                // var Brokerage = this.getView().getModel("itemmodel").getData()[0].Brokerage;
                // var Deposit= this.getView().getModel("itemmodel").getData()[0].Deposit;
                if (Model === undefined) {
                    this.getView().getModel("itemmodel").setData([]);
                }
                Model.push({
                    RentFrom: null,
                    RentTo: null,
                    Rent: "",
                    Deposit: "0.00",
                    Maintenance: "0.00",
                    Brokerage: "0.00"
                });
                this.getView().getModel("itemmodel").setData(Model);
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
            // onDeleteLOPItem: function (oEvent) {
            //     var selectedItem = this.getView().byId("idLOPTable").getSelectedItem().getBindingContext("itemmodel").getPath().split("/")[1];
            //     var oModel = this.getView().getModel("itemmodel");
            //     var oData = oModel.getData();
            //     oData.splice(selectedItem, 1);
            //     this.getView().getModel("itemmodel").setData(oData);
            // },

            // onAddLOPItems: function (oEvent) {
            //     var Model = this.getView().getModel("landlordmodel").getData();
            //     if (Model === undefined) {
            //         this.getView().getModel("landlordmodel").setData([]);
            //     }
            //     var Slno = this.getView().getModel("landlordmodel").getData().length + 1;
            //     Model.push({
            //         Slno: Slno,
            //         StartDate: null,
            //         EndDate: null,
            //         Name: "",
            //         Address: "",
            //         BankAccount: "",
            //         BankName: "",
            //         Branch: "",
            //         AccountType: "",
            //         Pan: "",
            //         IfscCode: "",
            //         Remittance: ""
            //     });
            //     this.getView().getModel("landlordmodel").setData(Model);
            //     if (Model.length === 15) {
            //         this.getView().byId("idLOPAdd1").setEnabled(false);
            //     }
            // },

            // onDeleteLOPItems: function (oEvent) {
            //     var selectedItem = this.getView().byId("idLOPTable1").getSelectedItem().getBindingContext("landlordmodel").getPath().split("/")[1];
            //     var oModel = this.getView().getModel("landlordmodel");
            //     var oData = oModel.getData();
            //     oData.splice(selectedItem, 1);
            //     this.getView().getModel("landlordmodel").setData(oData);
            // },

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
            // onchangenumber: function (oEvent) {
            //     var value = oEvent.getSource().getValue();
            //     if (value) {
            //         if (isNaN(value)) {
            //             var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
            //             oEvent.getSource().setValueState("Error");
            //             var sMessage = this.oResourceBundle.getText("Please Enter a valid Number");
            //             sap.m.MessageBox.error(
            //                 sMessage, {
            //                 styleClass: bCompact ? "sapUiSizeCompact" : ""
            //             });
            //         } else {
            //             oEvent.getSource().setValueState("None");
            //         }
            //     }
            // },
            onChangedate: function (oEvent) {
                if (oEvent.getSource().getValue()) {
                    oEvent.getSource().setValueState("None");
                }

            },
            // onPressPrev: function () {

            //     this.getView().byId("id1").setVisible(true);
            //     this.getView().byId("text1").setVisible(false);

            //     this.getView().byId("id2").setVisible(false);
            //     this.getView().byId("idLOPTable").setVisible(false);
            //     this.getView().byId("idLOPTable1").setVisible(false);
            //     // this.getView().byId("idcheck").setVisible(false);
            //     this.getView().byId("id3").setVisible(false);
            //     this.getView().byId("id4").setVisible(false);
            //     this.getView().byId("UploadCollection").setVisible(false);
            //     this.getView().byId("UploadCollection1").setVisible(false);
            //     this.getView().byId("idSubmit").setVisible(false);
            //     this.getView().byId("idCancel").setVisible(false);

            //     this.getView().byId("idPrevious").setVisible(false);
            //   },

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
                oBackEndModel = this.getOwnerComponent().getModel();

                // sap.ui.core.BusyIndicator.show();

                if (sOthersPernr) {
                    this.getData();
                }
            },
            //Event triggered on click on cancel at Switch user Dialog
            onPressCancelSwitchUser: function () {
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;

            },

            onSubmit: function () {
                if (Counter == 99) {
                    var sMessage = "Already Quarter is Allotted you couldn't Claim for Lease Quarter";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }
                var oSTableData = this.getView().getModel("itemmodel").getProperty("/");
                var oSTableDatalandlord = this.getView().getModel("landlordmodel").getProperty("/");
                if (oSTableData.length > 0) {
                    for (let i = 0; i < oSTableData.length; i++) {
                        if (i == 0) {
                            var TableRow = oSTableData[i];
                            if (TableRow.RentFrom == null ||
                                TableRow.RentTo == null ||
                                TableRow.Rent == '') {
                                var sMessage = "Please enter Rent Table details.";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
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
                var oValid = this.fnValidateError();
                if (oValid !== "") {
                    MessageBox.error(oValid);
                    return false;
                }

                this.onCreate();
            },

            onCreate: function () {

                var LeasedOData = this.getView().getModel("LeasedLocalMDL").getProperty("/");
                var sPfNo = this.getView().getModel("LeasedLocalMDL").getProperty("/Pernr");



                //    sReqId = this.getView().getModel("landlordmodel").getProperty("/Reqid");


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

                LeasedOData.Counter = Number(LeasedLocalMDL.oData.Counter);

                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                sReqid = "UR" + oDatTime + sPfNo;
                this.ReqId = sReqid;

                that.HData[0].Reqid = this.ReqId;
                sap.ui.core.BusyIndicator.show();

                //Attachment
                var oUploadCollection = this.getView().byId("UploadCollection1");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";
                //Remove deleted Attachment
                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();
                if (oModelData.Attachment.length > 0) {
                    for (var i = 0; i < oModelData.Attachment.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachment[i].Fname;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachment[i].Fname == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachment.splice(i, 1);
                        }
                    }
                }

                //final attachment list - to be pushed with payload
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var aFinalAttachArray = [];
                for (var k = 0; k < oModelData.Attachment.length; k++) {

                    var aAttachObj = {
                        ReqId: this.ReqId,
                        FileName: oModelData.Attachment[k].Fname,
                        Value: oModelData.Attachment[k].Fdata,
                        MimeType: oModelData.Attachment[k].MimeType,
                        FileType: "RENEWAL",
                    };
                    aFinalAttachArray.push(aAttachObj);
                }

                LeasedOData.HeaderToAttach = aFinalAttachArray;
                LeasedOData.HeaderToLandlord = this.getView().getModel("landlordmodel").getData();
                LeasedOData.HeaderToLandlord[0].Reqid = sReqid;
                LeasedOData.HeaderToItem = this.getView().getModel("itemmodel").getData();
                LeasedOData.HeaderToItem[0].Reqid = sReqid;

                var oBackEndModel = this.getOwnerComponent().getModel("LeasedOData");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/HeaderSet", LeasedOData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },

            _fcreateSuccess: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idreq").setEnabled(true);
                //  that.getView().byId("idSubmit").setEnabled(true);
                //  that.getView().byId("idCancel").setEnabled(true);
                // this.submitAttachments();
                // that.onStartUploads();
                this.getView().byId("idSubmit").setEnabled(true);
                var sMessage = "Request " + this.ReqId + " has been submitted and sent for approval";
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
                // var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                // sap.m.MessageBox.show(
                //     sMessage, {
                //     styleClass: bCompact ? "sapUiSizeCompact" : ""
                // }
                // );
                // this.getHistoryCall();
                // this.onCancel();
                // this.onPressNavBack();

            },

            onCancel: function () {
                // this.getView().byId("idLOPTable").removeAllItems();

                var oUploadCollection = this.getView().byId("UploadCollection1");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachment = [];
            },

            //Payload Attachment
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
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
                    /*	var fname = files.item(name).name;
                        var fileName = files.item(name).name;
                        var ftype = files.item(name).type;*/
                    var fname = file.name;
                    var ftype = file.type;
                    ftype1 = ftype;

                    // if (ftype === "image/jpeg") {
                    //     ftype1 = ".JPG";
                    // } else if (ftype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
                    //     ftype1 = ".xlsx";
                    // } else if (ftype === "application/kswps") {
                    //     ftype1 = ".PDF";
                    // } else {
                    //     ftype1 = ftype;
                    // }
                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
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
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        oModelData.Attachment.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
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
                            d.getView().getModel("ProjectData").refresh(true);
                        }
                    })
                }
            },


            onUploadComplete: function (oEvent) {
                var sUploadedFileName = oEvent.getParameter("files")[0].fileName;
                setTimeout(function () {
                    var oUploadCollection = this.getView().byId("UploadCollection");

                    for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                        if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                            oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                            break;
                        }
                    }

                    // delay the success message in order to see other messages before
                    // MessageToast.show("Event uploadComplete triggered");
                }.bind(this), 8000);
            },

            //AMC new deduction - file length exceeds
            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            fnValidateError: function () {
                var oMesg = "";

                if (this.getView().byId("UploadCollection1").getItems().length <= 0) {
                    oMesg = oMesg + "please upload Atachment" + "\n";

                }
                return oMesg;
            },
        });
    });