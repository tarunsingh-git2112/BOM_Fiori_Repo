sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox, UploadCollectionParameter, Filter, FilterOperator,) {
        "use strict";
        var that, oLoanMDL, AttachmentModel, ReqId, PerId;
        return Controller.extend("zpayrolapproval.controller.PFLoanAppr", {
            onInit: function () {
                var AttachmentModel = new sap.ui.model.json.JSONModel();
                AttachmentModel.setData([]);
                this.getView().setModel(AttachmentModel, "AttachmentModel");
                this.getOwnerComponent().getRouter().getRoute("PFLoanAppr").attachPatternMatched(this._onObjectMatched, this);
            },


            _onObjectMatched: function (oEvent) {
                // debugger
                if (sap.ui.getCore().getModel("OgolbelModel")) {
                    // var Data = sap.ui.getCore().getModel("OgolbelModel").getData();
                    // var ReqId = Data[0].RequestId;
                    // var PerId = Data[0].PfNo;
                    ReqId = oEvent.getParameter('arguments').RequestId;
                    PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
                    sap.ui.core.BusyIndicator.show();
                    this.getView()
                        .getModel("PFLoanModel").read("/LoanApproverSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')",
                            {
                                urlParameters: {
                                    $expand: "Attachment",
                                },
                                success: function (oData, response) {
                                    sap.ui.core.BusyIndicator.hide();
                                    oLoanMDL = new JSONModel(oData);
                                    this.getView().setModel(oLoanMDL, "oLoanMDL");
                                    oLoanMDL.setDefaultBindingMode("TwoWay");
                                    var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance(
                                        {
                                            pattern: "MM/yyyy",
                                        }
                                    );
                                    this.getView().byId("idAppDate").setValue(oDateTimeInstance.format(oData.ApplicationDate));
                                    this.getView().byId("idReject").setEnabled(true);
                                    if (oData.CurrentApprovalLevel !== oData.LevelsOfApproval) {
                                        this.getView().byId("idApprove").setVisible(false);
                                        // this.getView().byId("idForCM").setEnabled(true);
                                        // this.getView().byId("idForAGM").setEnabled(true);
                                        // this.getView().byId("idForCM").setEnabled(true);
                                        // this.getView().byId("idForAGM").setEnabled(true);
                                    } else {
                                        this.getView().byId("idApprove").setVisible(true);
                                        this.getView().byId("idApprove").setEnabled(true);
                                        // this.getView().byId("idForCM").setVisible(false);
                                        // this.getView().byId("idForAGM").setVisible(false);
                                    }
                                    var AttachmentModel = new sap.ui.model.json.JSONModel();
                                    AttachmentModel.setData(oData.Attachment.results);
                                    this.getView().setModel(AttachmentModel, "AttachmentModel");
                                }.bind(this),
                                error: function (oError) {
                                    sap.ui.core.BusyIndicator.hide();
                                    var bCompact = !!this.getView()
                                        .$()
                                        .closest(".sapUiSizeCompact").length;
                                    if (error.message === "HTTP request failed") {
                                        sap.m.MessageBox.error(sMessage, {
                                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                                        });
                                    } else {
                                        var data = JSON.parse(error.responseText);
                                        if (data) {
                                            var Mssg = data.error.message.value;
                                            sap.m.MessageBox.error(sMessage, {
                                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                                            });
                                        }
                                    }
                                }.bind(this),
                            }
                        );
                }
            },
            onAfterRendering: function () {
                // this.getView().byId("idFull").setVisible(true);
                // this.getView().byId("idExitFull").setVisible(false);
            },

            onChangeAmount: function (oEvent) {

                this.validateData();
            },

            getLoanDetails: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                this.reasonText = this.getView().getModel("oLoanMDL").getProperty("/PfLoanReason");
                switch (this.reasonText) {
                    case "Marriage Ceremony":
                        this.reason = "Marriage";

                        break;
                    case "Other Religious Function":
                        this.reason = "Religious";
                        break;
                    case "For Medical Expenses":
                        this.reason = "Medical";
                        break;
                    case "For Higher Education":
                        this.reason = "Education";
                        break;
                    case "For Foreign Travel":
                        this.reason = "Travel";
                        break;
                };
                var amount = this.getView().byId("idApproveAmount").getValue();
                if (!amount) {
                    amount = "0.00";
                }
                amount = amount + "m";
                var pernr = this.getView().getModel("oLoanMDL").getProperty("/Pernr");
                var OtherPernr = ""
                var calculation = this.getView().byId("idInterest").getValue();

                if (!calculation) {
                    calculation = "0.00";
                }
                calculation = calculation + "m";
                this.getView().getModel("PFLoanModel").read("/PfLoanSet(Pernr='" + pernr + "',OtherPernr='" + OtherPernr + "',Amount=" + amount + ",PfLoanReasonKey='" + this.reason + "',ReqType='A',NotionalInterestonECC=" + calculation + ")", {
                    urlParameters: {
                        $expand: "Attachment",
                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        this.getView().getModel("oLoanMDL").setProperty("/MonthlyRepayAmount", oData.MonthlyRepayAmount);
                        this.getView().getModel("oLoanMDL").setProperty("/InterestAmount", oData.InterestAmount);
                        this.getView().getModel("oLoanMDL").setProperty("/DeductionPercentage", oData.DeductionPercentage);
                    }.bind(this),
                    error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        var sMessage = JSON.parse(oError.responseText).error.message
                            .value;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                    }.bind(this),
                });
                // }
            },

            validateData: function () {
                var amount = this.getView().getModel("oLoanMDL").getProperty("/ApprovedAmount");
                if (amount) {
                    if (isNaN(amount)) {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var sMessage = "Please enter a valid amount";
                        this.getView().byId("idApproveAmount").setValueState("Error");
                        MessageBox.error(
                            sMessage,
                            {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            }
                        );
                        return false;
                    } else {
                        var PFamount = this.getView().getModel("oLoanMDL").getProperty("/Amount");
                        if (parseFloat(amount) > parseFloat(PFamount)) {
                            this.getView().byId("idApproveAmount").setValueState("Error");
                            sMessage = "Approved Amount Can not be greater than Requested amount";
                            MessageBox.error(
                                sMessage,
                                {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                }
                            );
                            return false;
                        } else {
                            this.getView().byId("idApproveAmount").setValueState("None");
                            this.getView().byId("idApproveAmount").setValue(parseFloat(amount).toFixed(2).toString());
                            this.getLoanDetails();
                            return true;
                        }
                    }
                } else {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    var sMessage = "Please enter the approved amount";
                    this.getView().byId("idApproveAmount").setValueState("Error");
                    MessageBox.error(
                        sMessage,
                        {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        }
                    );
                    return false;
                }
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView()
                    .getModel("oGlobalModel")
                    .setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainapproval");
            },

            onPressApprove: function () {
                if (this.validateData()) {
                    this.updateRequest("A", "");
                }
            },

            onPressSave: function () {
                this.updateRequest("S", "");
            },

            onPressReject: function () {
                this.updateRequest("R", "");
            },

            onPressForCM: function () {
                this.updateRequest("A", "CM");
            },

            onPressForAGM: function () {
                this.updateRequest("A", "AGM");
            },

            updateRequest: function (oStatus, oFlag) {
                sap.ui.core.BusyIndicator.show();
                var loanModel = this.getView().getModel("oLoanMDL");
                var jModel = new sap.ui.model.json.JSONModel();
                var data = loanModel.getJSON();
                jModel.setJSON(data);
                jModel.oData.Status = oStatus;
                jModel.oData.ApproveBtnFlag = oFlag;
                jModel.oData.RepaymentDate = new Date(jModel.oData.RepaymentDate);
                jModel.oData.RepaymentStartDate = new Date(jModel.oData.RepaymentStartDate);
                jModel.oData.ApplicationDate = new Date(jModel.oData.ApplicationDate);
                jModel.oData.InterestBegda = new Date(jModel.oData.InterestBegda);
                jModel.oData.InterestEndda = new Date(jModel.oData.InterestEndda);
                jModel.oData.Doj = new Date(jModel.oData.Doj);
                jModel.oData.SuperannuationDate = new Date(jModel.oData.SuperannuationDate);
                this.getView().getModel("PFLoanModel").create("/LoanApproverSet", jModel.oData, {
                    success: function (oData) {
                        var that = this;
                        sap.ui.core.BusyIndicator.hide();
                        this.getView().byId("idApprove").setEnabled(false);
                        // this.getView().byId("idForCM").setEnabled(false);
                        // this.getView().byId("idForAGM").setEnabled(false);
                        this.getView().byId("idReject").setEnabled(false);
                        if (oStatus == "A") {
                            var message = "Request has been Approved";
                        } else {
                            var message = "Request has been Rejected";
                        }
                        if (oStatus == "S") {
                            var message = "Request has been Saved";
                        }
                        sap.m.MessageBox.success(message, {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.onPressNavbutton();
                                }
                            }
                        });
                    }.bind(this),
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        var data = JSON.parse(oError.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            sap.m.MessageBox.error(Mssg);
                        }
                    }
                });
            },

            handleLinkPress: function (oEvent) {
                var obj = oEvent
                    .getSource()
                    .getBindingContext("AttachmentModel")
                    .getObject();
                var Url = obj.URI;
                window.open(Url);
            },

            onPressPreview: function (oEvent) {
                var sServiceURL = this.getView().getModel("PFLoanModel").sServiceUrl;
                var URI = sServiceURL + "/AttachmentSet(Pernr='" + PerId + "',RequestId='" + ReqId + "',FileName='SANCTION_LETTER.PDF')/$value";
                window.open(URI);
            }
        });
    });
