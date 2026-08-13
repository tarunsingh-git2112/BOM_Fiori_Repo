sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zbankqf/model/models",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/ui/core/routing/History",
    "zbankqf/model/formatter",

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, JSONModel, MessageBox, History, formatter) {
        "use strict";
        var that, BnkQtrHeaderMDl, SReqid, sPernr, sOthersPernr, SNotid, sState, sNotifDetails, sREQUESTOR, oDownsReqId, sCity, sState, oBackEndModel, NotifDetails, oAccRej, sAttachment, sProperties, SReqidAttach;

        return Controller.extend("zbankqf.controller.MyNotification", {
            f: formatter,
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("MyNotification").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {

                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                sPernr = oArgs.sPernr;
                SNotid = "";
                SReqid = "";

                sNotifDetails = new JSONModel([]);
                this.getView().setModel(sNotifDetails, "sNotifDetails");

                NotifDetails = new JSONModel([]);
                this.getView().setModel(NotifDetails, "NotifDetails");


                this.getData();

            },
            _onCancelBtnPress: function () {
                var sPreviousHash = History.getInstance().getPreviousHash();

                // if (sPreviousHash !== undefined) {
                //     history.go(-1);
                // } else {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("HomeBankQuarter", true);
                // }
            },
            getData: function () {
                oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
                }
                //Displaying Header details
                oBackEndModel.read("/HeaderSet(Reqid='" + SReqid + "',Pernr='" + sPernr + "')", {
                    success: (that._fGetHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/Header", oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("oGlobalModel").getProperty("/Header").Pernr;
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("oGlobalModel").setProperty("/Header/Pernr", HeaderPF);
                that.getView().getModel("oGlobalModel").setProperty("/Pernr", sPernr);
                that.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", sOthersPernr);

                oBackEndModel = that.getOwnerComponent().getModel();
                var aFiltersRequ = [];
                aFiltersRequ.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                oBackEndModel.read("/NotificationSet()", {
                    filters: aFiltersRequ,
                    success: (that._fGetNotifSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            _fGetNotifSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("sNotifDetails").setData(oData.results);
                that.getView().getModel("NotifDetails").setProperty("/Acknowledgement", false);
                that.getView().getModel("NotifDetails").setProperty("/Submit", false);
            },
            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },
            onAcknowledge: function () {

            },
            onSelRow: function (oEvent) {

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();
                var myTableRows = ocrmTbl.getModel("sNotifDetails").getData();
                that.getView().getModel("NotifDetails").setProperty("/Acknowledgement", true);
                that.getView().getModel("NotifDetails").setProperty("/Submit", true);

                if (btnsDisplayRowCnt.length > 1) {
                    sap.m.MessageBox.success("Please do not select more than one row");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    that.getView().getModel("NotifDetails").setProperty("/Acknowledgement", false);
                    that.getView().getModel("NotifDetails").setProperty("/Submit", false);
                    return;
                } else if (btnsDisplayRowCnt.length == 0) {
                    that.getView().getModel("NotifDetails").setProperty("/Acknowledgement", false);
                    that.getView().getModel("NotifDetails").setProperty("/Submit", false);
                }

            },
            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPernr = "";
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.getData();
                } else {
                    sap.m.MessageToast.show("Already in self mode");
                }
            },
            //Event triggered on click of Switch user link at Header
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                        "zbankqf.Fragment.SwitchUserCase", this);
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
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.getData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            resetPageData: function () {
                // sRequestId = "";
                oBackEndModel = this.getOwnerComponent().getModel();

                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr) {
                    this.getData();
                }
            },
            //Event triggered on click on cancel at Switch user Dialog
            onPressCancelSwitchUser: function () {
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;

            },
            _onSubmitBtnPress: function () {
                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();
                var myTableRows = ocrmTbl.getModel("sNotifDetails").getData();


                var sNotifications = [];
                for (var q = 0; q < btnsDisplayRowCnt.length; q++) {
                    sNotifications.push(myTableRows[btnsDisplayRowCnt[q]]);

                }

                if (sNotifications[0].Acknowledgement == "" || sNotifications[0].Acknowledgement == undefined) {
                    sap.m.MessageBox.success("Please do enter acknowledgment for selected row");
                    return;
                }

                var payload = sNotifications[0];
                oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/NotificationSet", payload, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },
            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Notification submitted successfully");
                    this.getView().getModel("NotifDetails").setData({});
                    var ocrmTbl = this.getView().byId("idTable");
                    var oBinding = ocrmTbl.getBinding("rows");
                    var tblRowscount = oBinding.getLength();
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },
            onDownload: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("sNotifDetails").getObject();
                window.open(obj.Url);
                // var Media = obj.__metadata.media_src;
                // var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                // window.open(sMedia);

            },
        });
    });
