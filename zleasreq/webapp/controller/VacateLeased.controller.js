sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zleasreq/model/models",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, History, JSONModel, MessageBox, MessageToast) {
        "use strict";
        var that, sPernr, itemmodel, landlordmodel, Direct, sOthersPernr, LeasedHistoryLocalMDL, sReqid, oBackEndModel, LeasedLocalMDL;

        return Controller.extend("zleasreq.controller.VacateLeased", {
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
                oRouter.getRoute("VacateLeased").attachPatternMatched(this._onObjectMatched, this);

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

            },
            onAfterRendering: function () {
                this.oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                this.getView().byId("idSubmit").setVisible(true);
                this.getView().byId("idCancel").setVisible(true);
                this.getView().byId("id1").setVisible(false);
                this.getView().byId("id2").setVisible(true);
                this.getView().byId("idLOPTable").setVisible(true);
                this.getView().byId("idLOPTable1").setVisible(true);
                this.getView().byId("idcheck").setVisible(false);
                this.getView().byId("id3").setVisible(true);
                this.getView().byId("text1").setVisible(true);
                this.getView().byId("text2").setVisible(true);

                this.getView().byId("UploadCollection").setVisible(false);
                this.getView().byId("UploadCollection1").setVisible(false);
                this.getView().byId("id4").setVisible(true);

                this.getView().getModel("oGlobalModel").setProperty("/Appr1Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr2Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr3Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr5Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr4Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr6Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr7Editable", true);

            },

            _onObjectMatched: function (oEvent) {

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "16987";
                // sPernr = "31393";
                // sPernr = "25801";
                // sPernr = "20827";
                // sPernr = "33343";
                // sPernr = "32470";
                sReqid = "";
                this.getData();
                this.getHistoryCall();
                this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

            },

            onPressNavBack: function () {
                this.getView().byId("id1").setVisible(true);
                // this.getView().byId("id1").setValue("");
                // this.getView().byId("idPrevious").setVisible(false);
                this.getView().byId("idSubmit").setVisible(false);
                this.getView().byId("idCancel").setVisible(false);
                this.getView().byId("id2").setVisible(false);
                this.getView().byId("idLOPTable").setVisible(false);
                this.getView().byId("idLOPTable1").setVisible(false);
                this.getView().byId("idcheck").setVisible(false);
                this.getView().byId("id3").setVisible(false);
                this.getView().byId("UploadCollection").setVisible(false);
                this.getView().byId("UploadCollection1").setVisible(false);
                this.getView().byId("text1").setVisible(false);
                this.getView().byId("text2").setVisible(false);

                this.getView().byId("id4").setVisible(false);
                this.getView().byId("ObjectPageSubSection2").setVisible(true);
                // this.getOwnerComponent().getRouter().navTo("RequestLeasedQuarter");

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

                // var aFiltersNew = [];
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
                // that.Headerdata.push(oData);
                that.getView().getModel("landlordmodel").setData(oData.results);
                that.getView().getModel("landlordmodel").updateBindings();
            },

            _fGetitemmodelSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                // that.Headerdata.push(oData);
                that.getView().getModel("itemmodel").setData(oData.results);
                that.getView().getModel("itemmodel").updateBindings();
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
                //  that.getView().byId("idSubmit").setEnabled(false);

                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                if (sMsg == "Request not processed as SYS-Number not Found. Please Contact Admin Desk.") {
                    var ReqId = that.getView().getModel("LeasedLocalMDL").getData().Reqid;
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.information(
                        sMsg, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                var sMessage = "Request " + ReqId + " has been submitted and sent for approval";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                                sap.m.MessageBox.success(
                                    sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    actions: [sap.m.MessageBox.Action.OK],
                                    emphasizedAction: sap.m.MessageBox.Action.OK,
                                    onClose: function (oAction) {
                                        if (oAction === "OK") {
                                            that.onCancel();
                                            that.onPressNavBack();
                                        }
                                    }
                                },
                                );
                            }
                        }
                    },
                    );
                }
                else {
                    sap.m.MessageBox.error(sMsg);
                }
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
            onChangedate: function (oEvent) {
                if (oEvent.getSource().getValue()) {
                    oEvent.getSource().setValueState("None");
                }

            },
            // onPressPrev: function () {

            //     this.getView().byId("id1").setVisible(true);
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


            onSubmit: function () {
                // this.validateData();
                // this.onCreate();
                if (this.validateData()) {
                    this.onCreate();
                }
            },


            validateData: function () {
                var flag = false;

                ["date", "idreason"].every(function (item) {

                    if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {

                        that.getView().byId(item).setValueState("Error");

                        var sMessage = that.oResourceBundle.getText("Enter all the Mandatory Fields");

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
                })
                if (!flag) {
                    return true;
                }
            },

            onCreate: function () {

                var sPfNo = this.getView().getModel("LeasedLocalMDL").getProperty("/Pernr");
                var LeasedOData = this.getView().getModel("LeasedLocalMDL").getProperty("/");
                LeasedOData.Counter = Number(LeasedLocalMDL.oData.Counter);

                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                sReqid = "VQ" + oDatTime + sPfNo;
                this.ReqId = sReqid;

                that.HData[0].Reqid = this.ReqId;
                that.HData[0].ReqStatus = "PENDING";
                sap.ui.core.BusyIndicator.show();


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
                // that.getView().byId("idCancel").setEnabled(true);
                // this.submitAttachments();
                // that.onStartUploads();
                this.getView().byId("idSubmit").setEnabled(true);
                var sMessage = oData.Message;
                // var sMessage = "Request " + this.ReqId + " has been submitted and sent for approval";
                // var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                // sap.m.MessageBox.show(
                //     sMessage, {
                //     styleClass: bCompact ? "sapUiSizeCompact" : ""
                // }
                // );
                // this.getHistoryCall();
                // this.onCancel();
                // this.onPressNavBack();
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                //     oRouter.navTo("HomeBankQuarter", true);
                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                sap.m.MessageBox.show(
                    sMessage, {
                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                    actions: [sap.m.MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.onCancel();
                            that.onPressNavBack();
                        }
                    }
                },
                );
            },

            onCancel: function () {
                this.getView().byId("date").setValue("");
                this.getView().byId("idreason").setValue("");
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

        });
    });