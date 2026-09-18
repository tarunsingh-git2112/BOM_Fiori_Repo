sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zleasereq/model/models",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, History, JSONModel, MessageBox, MessageToast, UploadCollectionParameter, Filter, FilterOperator) {
        "use strict";
        var that, sPernr, itemmodel, landlordmodel, Direct, LeasedHistoryLocalMDL, sOthersPernr, sAttachment, excelContent = [], sReqid, RentTo, RentFrom, oBackEndModel, LeasedLocalMDL, oAccRej, sProperties;

        return Controller.extend("zleasereq.controller.DisplayLQ", {
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("DisplayLQ").attachPatternMatched(this._onObjectMatched, this);

                //Local Modelonchan
                LeasedLocalMDL = new JSONModel();
                this.getView().setModel(LeasedLocalMDL, "LeasedLocalMDL");
                LeasedLocalMDL.setSizeLimit("10000");

                var itemmodel = new sap.ui.model.json.JSONModel();
                itemmodel.setData([]);
                this.getView().setModel(itemmodel, "itemmodel");

                var landlordmodel = new sap.ui.model.json.JSONModel();
                landlordmodel.setData([]);
                this.getView().setModel(landlordmodel, "landlordmodel");
                sAttachment = [];

                var AttachModel = new sap.ui.model.json.JSONModel([]);
                // AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");
            },

            onPressNavBack: function () {
                this.getView().byId("id1").setVisible(true);

                this.getView().byId("idSubmit").setVisible(false);
                this.getView().byId("idCancel").setVisible(false);
                this.getView().byId("id2").setVisible(false);
                this.getView().byId("idLOPTable").setVisible(false);
                this.getView().byId("idLOPTable1").setVisible(false);
                this.getView().byId("id3").setVisible(false);
                this.getView().byId("UploadCollection").setVisible(false);
                this.getView().byId("UploadCollection1").setVisible(false);
                this.getView().byId("idAttachTable").setVisible(false);
                this.getView().byId("id4").setVisible(false);
                this.getView().byId("ObjectPageSubSection2").setVisible(true);
            },

            onAfterRendering: function () {

                this.custattacharray = [];

                this.oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                this.getView().byId("id1").setVisible(false);
                this.getView().byId("id2").setVisible(true);
                this.getView().byId("idLOPTable").setVisible(true);
                this.getView().byId("idLOPTable1").setVisible(true);
                // this.getView().byId("idcheck").setVisible(true);
                // this.getView().byId("idLOPTable2").setVisible(true);
                this.getView().byId("id3").setVisible(true);
                this.getView().byId("id4").setVisible(false);
                // this.getView().byId("idreq1").setVisible(false);
            },


            _onObjectMatched: function (oEvent) {
                //  var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                //  sPernr = fnGetuser.substring(2, 7);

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
                var bFilters = [];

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

                // oBackEndModel.read("/AttachSet(Reqid='" + sReqid + "',FileType='',FileName='')", {
                //     success: (that._fGetAttachmentSetSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                bFilters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, sReqid));

                oBackEndModel.read("/AttachSet", {
                    filters: bFilters,
                    success: (that._fGetAttachmentSetSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetLeasedDataSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                that.HData = [];
                that.HData.push(oData);
                // that.getView().getModel("LeasedLocalMDL").setProperty("/Header", oData);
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

            _fGetitemmodelSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var itemmodel;
                itemmodel = new JSONModel([]);
                that.getView().setModel(itemmodel, "itemmodel");
                that.getView().getModel("itemmodel").setData(oData.results);
                that.getView().getModel("itemmodel").updateBindings();
            },

            _fGetlandlordmodelSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var landlordmodel;
                landlordmodel = new JSONModel([]);
                that.getView().setModel(landlordmodel, "landlordmodel");
                that.getView().getModel("landlordmodel").setData(oData.results);
                that.getView().getModel("landlordmodel").updateBindings();
            },

            _fGetAttachmentSetSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AttachModel").setData(oData.results);
                that.getView().getModel("AttachModel").updateBindings();
            },

            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },

            _fBackEndInvocationError: function (oError, response) {
                sap.ui.core.BusyIndicator.hide();
                try {
                    sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                } catch (e) {
                    var sMsg = $(oError.responseText).find('message').first().text();
                };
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