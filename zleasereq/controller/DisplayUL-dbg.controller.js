sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zleasereq/model/models",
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
        var that, sPernr, itemmodel, landlordmodel, sOthersPernr, sReqid, oBackEndModel, LeasedLocalMDL;

        return Controller.extend("zleasereq.controller.DisplayUL", {
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("DisplayUL").attachPatternMatched(this._onObjectMatched, this);

                LeasedLocalMDL = new JSONModel();
                this.getView().setModel(LeasedLocalMDL, "LeasedLocalMDL");
                LeasedLocalMDL.setSizeLimit("10000");

                landlordmodel = new JSONModel([]);
                this.getView().setModel(landlordmodel, "landlordmodel");
                landlordmodel.setSizeLimit("10000");

                itemmodel = new JSONModel([]);
                this.getView().setModel(itemmodel, "itemmodel");
                itemmodel.setSizeLimit("10000");
            },

            onAfterRendering: function () {
                this.getView().byId("id1").setVisible(false);
                this.getView().byId("id4").setVisible(false);
                // this.getView().byId("idSubmit").setVisible(false);
                // this.getView().byId("idCancel").setVisible(false);

                this.getView().byId("UploadCollection").setVisible(false);

                this.getView().byId("UploadCollection1").setVisible(false);
                this.getView().byId("text1").setVisible(true);
                this.getView().byId("text2").setVisible(true);


                this.getView().getModel("oGlobalModel").setProperty("/Appr1Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr2Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr3Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr5Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr4Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr6Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/Appr7Editable", false);
            },

            _onObjectMatched: function (oEvent) {
                that = this;
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                sReqid = oArgs.Reqid;
                sPernr = oArgs.sPernr;

                // sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
                }

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("LeasedOData");
                // sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Reqid='" + sReqid + "',Pernr='" + sPernr + "')", {
                    //  filters: aFilters,
                    success: (that._fGetLeasedDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                aFilters.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.EQ, sReqid));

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
            },

            _fGetLeasedDataSuccess: function (oData) {
                that.HData = [];
                that.HData.push(oData);
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LeasedLocalMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("LeasedLocalMDL").getProperty("/Pernr");
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("LeasedLocalMDL").setProperty("/Pernr", HeaderPF);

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

            //Event triggered on click of Switch user link at Header
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                        "zleasereq.Fragment.SwitchUserCase", this);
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

            onPressNavBack: function () {
                this.getView().byId("id1").setVisible(true);
                // this.getView().byId("id1").setValue("");
                // this.getView().byId("idPrevious").setVisible(false);
                // this.getView().byId("idSubmit").setVisible(false);
                // this.getView().byId("idCancel").setVisible(false);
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
            },

            // onCreate: function () {

            //     var sPfNo = this.getView().getModel("LeasedLocalMDL").getProperty("/Pernr");
            //     var LeasedOData = this.getView().getModel("LeasedLocalMDL").getProperty("/");

            //     var oDatTime1 = new Date();
            //     var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
            //         pattern: "yyyyMMddHHmmss",
            //     });
            //     var oDatTime = oFormatDate.format(oDatTime1);
            //     sReqid = "UL" + oDatTime + sPfNo;
            //     this.ReqId = sReqid;

            //     that.HData[0].Reqid = this.ReqId;
            //     sap.ui.core.BusyIndicator.show();


            //     LeasedOData.HeaderToLandlord = this.getView().getModel("landlordmodel").getData();
            //     LeasedOData.HeaderToLandlord[0].Reqid = sReqid;
            //     LeasedOData.HeaderToItem = this.getView().getModel("itemmodel").getData();
            //     LeasedOData.HeaderToItem[0].Reqid = sReqid;
            //     var oBackEndModel = this.getOwnerComponent().getModel("LeasedOData");
            //     oBackEndModel.setUseBatch(false);
            //     sap.ui.core.BusyIndicator.show(0);

            //     oBackEndModel.create(
            //         "/HeaderSet", LeasedOData, {
            //         success: jQuery.proxy(this._fcreateSuccess, this),
            //         error: jQuery.proxy(this._fBackEndInvocationError, this)
            //     });


            // },

            // _fcreateSuccess: function (oData, response) {

            //     sap.ui.core.BusyIndicator.hide();
            //     // this.submitAttachments();
            //     // that.onStartUploads();
            //     this.getView().byId("idSubmit").setEnabled(true);
            //     var sMessage = "Request " + this.ReqId + " has been submitted and sent for approval";
            //     var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
            //     sap.m.MessageBox.show(
            //         sMessage, {
            //         styleClass: bCompact ? "sapUiSizeCompact" : ""
            //     }
            //     );
            //     // this.onCancel();
            //     this.onPressNavBack();
            //     // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            //     //     oRouter.navTo("HomeBankQuarter", true);
            // },

            onCancel: function () {
                this.getView().byId("idLOPTable").removeAllItems();
                this.getView().byId("idLOPTable1").removeAllItems();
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