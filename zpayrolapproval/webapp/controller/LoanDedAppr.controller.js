sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Dialog, Label, Text, TextArea, Button, MobileLibrary) {
        "use strict";

        return Controller.extend("zpayrolapproval.controller.LoanDedAppr", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('LoanDedAppr').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                var that = this;
                this.marquee();
                if (sap.ui.getCore().getModel("OgolbelModel")) {
                    var Data = sap.ui.getCore().getModel("OgolbelModel").getData();
                    var ReqId = Data[0].RequestId;
                    var PerId = Data[0].PfNo;
                    this.ReqId = ReqId;
                    this.PerId = PerId;
                }

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");
                this.Headerdata = [];
                var LoanCreateLocalMDL = new sap.ui.model.json.JSONModel();
                LoanCreateLocalMDL.setData([]);
                this.getView().setModel(LoanCreateLocalMDL, "LoanCreateLocalMDL");

                this.getView().getModel("LoanDedModel").read("/LoanDeductionsSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')", {
                    success: function (oData, response) {
                        this.Headerdata.push(oData);
                        this.getView().getModel("LoanCreateLocalMDL").setData(oData);
                        this.getView().getModel("LoanCreateLocalMDL").refresh(true);

                    }.bind(this),
                    error: function (error, response) {
                        // debugger
                        if (error.message === "HTTP request failed") {
                            that.onfunctionerror(error.message);
                        } else {
                            var data = JSON.parse(error.responseText);
                            if (data) {
                                var Mssg = data.error.message.value;
                                that.onfunctionerror(Mssg);
                            }
                        }

                    }.bind(this)

                });

                //Attachments
                var filters = [];
                //    filters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, req));
                //TODO replace requestID
                filters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, this.ReqId));
                filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, this.PerId));
                this.getView().getModel("LoanDedModel").read("/AttachmentSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("AttachModel").setProperty("/", oData.results);
                        //  this.getView().getModel("AttachModel").setData(oData.results);
                        this.getView().getModel("AttachModel").refresh(true);
                        var oNewModel = this.getView().getModel("AttachModel");
                        console.log(oNewModel);

                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });
            },
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Url);
            },
            marquee: function () {

                var msg = "Kindly verify Loan Details from CBS before approval";// From date "+ DeclStdt + " To date "+ DeclEddt +" .";
                this.getView().byId("idScrollText").setContent('<marquee style="font-size: 1.0rem;color: blue;font-height: 3.0rem;font-weight: italic">' + msg + '</marquee>');

            },
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainapproval");
            },
            onUpdatedata: function (value) {
                var that = this;
                var ReqId = this.ReqId;
                var PerId = this.PerId;
                sap.ui.core.BusyIndicator.show(0);
                this.getView().byId("idBtnApprove").setEnabled(false);
                this.Headerdata[0].ReqStatus = value;
                this.Headerdata[0].RejReason = "";
                var oModel = this.getView().getModel("LoanDedModel");
                oModel.setUseBatch(false);

                oModel.create("/LoanDeductionsSet", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        //         var oResponseHeader = response.headers["sap-message"];
                        //    var oResponseMessage = JSON.parse(oResponseHeader);
                        sap.m.MessageBox.success(
                            "Request has been Approved", {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.onPressNavbutton();
                                }
                            }
                        });
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            that.onfunctionerror(Mssg);
                        }
                    }.bind(this)

                });
            },
            onfunctionerror: function (mesg) {
                var that = this;
                sap.m.MessageBox.error(
                    mesg, {
                    title: "Information",
                    actions: [sap.m.MessageBox.Action.OK],
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.onPressNavbutton();
                        }
                    }
                });
            },
            onPressRejectcall: function (rejecttxt) {
                var that = this;
                var ReqId = this.ReqId;
                var PerId = this.PerId;
                sap.ui.core.BusyIndicator.show(0);
                this.getView().byId("idBtnReject").setEnabled(false);
                var value = "R";
                this.Headerdata[0].ReqStatus = value;
                this.Headerdata[0].RejReason = rejecttxt;
                var oModel = this.getView().getModel("LoanDedModel");
                oModel.setUseBatch(false);
                oModel.create("/LoanDeductionsSet", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnReject").setEnabled(true);
                        //   var oResponseHeader = response.headers["sap-message"];
                        sap.m.MessageBox.success(
                            "Request has been Rejected", {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.onPressNavbutton();
                                }
                            }
                        });
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnReject").setEnabled(true);
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            that.onfunctionerror(Mssg);
                        }
                    }.bind(this)

                });
            },
            // onPressAppr:function(){
            //     var value ="A";
            //   this.onUpdatedata(value);

            //  },

            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Loan Request',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Loan Request',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 30,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.onPressRejectcall(self._sAprComments);

                            }
                        }
                    }),
                    endButton: new Button({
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
            onPressAppr: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Approve Loan Request',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Approve Loan Request',
                            labelFor: 'approveDialogTextarea'
                        }),
                        new TextArea('approveDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 30,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Accept,
                        text: 'Approve',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('approveDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('approveDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('approveDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.onPressApprovecall(self._sAprComments);

                            }
                        }
                    }),
                    endButton: new Button({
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
            onPressApprovecall: function (approvetxt) {
                var that = this;
                var ReqId = this.ReqId;
                var PerId = this.PerId;
                sap.ui.core.BusyIndicator.show(0);
                this.getView().byId("idBtnApprove").setEnabled(false);
                var value = "A";
                this.Headerdata[0].ReqStatus = value;
                this.Headerdata[0].RejReason = approvetxt;
                var oModel = this.getView().getModel("LoanDedModel");
                oModel.setUseBatch(false);
                oModel.create("/LoanDeductionsSet", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        //   var oResponseHeader = response.headers["sap-message"];
                        //   var oResponseMessage = JSON.parse(oResponseHeader);
                        sap.m.MessageBox.success(
                            "Request has been Approved", {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.onPressNavbutton();
                                }
                            }
                        });
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            that.onfunctionerror(Mssg);
                        }
                    }.bind(this)

                });

            },

        });
    });
