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

        return Controller.extend("zpayrolapproval.controller.Overtime", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('Overtime').attachPatternMatched(this._onObjectMatched, this);
            },


            _onObjectMatched: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                // debugger
                var that = this;
                var ReqId = oEvent.getParameter('arguments').RequestId;
                var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
                var odataModel = new sap.ui.model.json.JSONModel();
                odataModel.setData([]);

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);

                this.getView().setModel(AttachModel, "AttachModel");

                this.Headerdata = [];
                this.getView().setModel(odataModel, "odataModel");
                this.getView().getModel("OvertimeModel").read("/HeaderSet(RequestId='" + ReqId + "')", {

                    success: function (oData, response) {

                        this.Headerdata.push(oData);
                        this.getView().byId("idEmpApptext").setText("Name: " + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idPFno").setText(Number(oData.PfNo).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.BranchTxt + "  (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreTxt);
                        this.getView().byId("idZone").setText(oData.ZoneTxt);
                        this.getView().byId("idAccountType").setText(oData.Acctype);
                        this.getView().byId("idAccountNo").setText(oData.Accno);

                        this.getView().getModel("odataModel").setData(oData);

                        // var OTDate = oData.Otdate.getDate() + "/" + (oData.Otdate.getMonth() + 1) + "/" + oData.Otdate.getFullYear();
                        //  this.getView().byId("idOTDate").setValue(OTDate);

                        var StartTime = this.msToHMS(oData.Stime.ms);
                        this.getView().byId("idStartTime").setValue(StartTime);
                        var EndTime = this.msToHMS(oData.Etime.ms);
                        this.getView().byId("idEndTime").setValue(EndTime);

                        var filters = [];

                        filters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, ReqId));

                        this.getView().getModel("OvertimeModel").read("/AttachmentSet", {

                            filters: filters,
                            success: function (oData, response) {
                                sap.ui.core.BusyIndicator.hide();

                                this.getView().getModel("AttachModel").setData(oData.results);
                            }.bind(this),
                            error: function (error, response) {
                                sap.ui.core.BusyIndicator.hide();
                                sap.m.MessageToast.show("Error");
                                var data = JSON.parse(error.responseText);
                                if (data) {
                                    var Mssg = data.error.message.value;
                                    that.onfunctionerror(Mssg);
                                }

                            }.bind(this)

                        });

                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            that.onfunctionerror(Mssg);
                        }
                    }.bind(this)

                });
            },


            onPressAppr: function () {
                var value = "Approve";
                this.onUpdatedata(value);

            },
            onPressRejectcall: function (rejecttxt) {

                var that = this;
                sap.ui.core.BusyIndicator.show();
                var value = "Reject"
                this.Headerdata[0].Status = value;
                this.Headerdata[0].Remark = rejecttxt;
                var oModel = this.getView().getModel("OvertimeModel");
                oModel.setUseBatch(true);
                oModel.create("/HeaderSet", this.Headerdata[0], {
                    success: function (oData, response) {

                        sap.ui.core.BusyIndicator.hide();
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
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            that.onfunctionerror(Mssg);
                        }
                    }.bind(this)

                });
            },
            onUpdatedata: function (value) {
                // debugger
                var that = this;
                sap.ui.core.BusyIndicator.show();
                this.getView().byId("idBtnApprove").setEnabled(false);
                this.Headerdata[0].Status = value;
                this.Headerdata[0].Remark = "";
                var oModel = this.getView().getModel("OvertimeModel");
                oModel.setUseBatch(true);
                oModel.create("/HeaderSet", this.Headerdata[0], {
                    success: function (oData, response) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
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
                        // debugger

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
            onPressReject: function () {

                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Overtime Allowance',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Overtime Allowance',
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

            msToHMS: function (totalTime) {
                // 1- Convert to seconds:
                let seconds = totalTime / 1000;
                // 2- Extract hours:
                const hours = parseInt(seconds / 3600); // 3,600 seconds in 1 hour
                seconds = seconds % 3600; // seconds remaining after extracting hours
                // 3- Extract minutes:
                const minutes = parseInt(seconds / 60); // 60 seconds in 1 minute
                // 4- Keep only seconds not extracted to minutes:
                seconds = seconds % 60;
                var totalCalcualtedtime = (hours + ":" + minutes + ":" + seconds);
                return totalCalcualtedtime;

            },

            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },

            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainapproval");
            },
        });
    });

