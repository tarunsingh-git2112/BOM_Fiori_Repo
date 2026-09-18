sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/UploadCollectionParameter",
    "zmdmcell/model/formatter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Filter, FilterOperator, MessageBox, UploadCollectionParameter, formatter) {
        "use strict";
        var that, oCaseModel, oZoneModel, oBranchModel, itemzone, AttachmentModel, zoneitemnumber, AAitemnumber, pernritemnumber, branchitemnumber;
        return Controller.extend("zmdmcell.controller.RIF.RifView", {
            formatter: formatter,
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("RifView").attachPatternMatched(this.onObjectMatched, this);
                that = this;
                // var AttachmentModel = new sap.ui.model.json.JSONModel();
                // AttachmentModel.setData([]);
                // this.getView().setModel(AttachmentModel, "AttachmentModel");
                var oPernrModel = new JSONModel([]);
                this.getView().setModel(oPernrModel, "oPernrModel");
                oPernrModel.setDefaultBindingMode("TwoWay");
            },
            onPressBack: function () {
                // var AttachmentModel = new sap.ui.model.json.JSONModel();
                // AttachmentModel.setData([]);
                // this.getView().setModel(AttachmentModel, "AttachmentModel");
                oCaseModel = new JSONModel();
                that.getView().setModel(oCaseModel, "oCaseModel");
                var oPernrModel = new JSONModel([]);
                this.getView().setModel(oPernrModel, "oPernrModel");
                this.getOwnerComponent().getRouter().navTo("RifOverview");
            },
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },
            onObjectMatched: function (oEvent) {


                this.getView().getModel("oGlobalModel").setProperty("/Fraud", false);
                this.getView().getModel("oGlobalModel").setProperty("/Vigilence", false);
                this.getView().getModel("oGlobalModel").setProperty("/DisciplineVisible", false);
                var oPernrModel = new JSONModel([]);
                this.getView().setModel(oPernrModel, "oPernrModel");

                // var caseId = this.getView().getModel("oGlobalModel").getProperty("/CaseId");
                var caseId = oEvent.mParameters.arguments.CaseId;
                // if (!caseId) {
                //     caseId = "";
                // } else {
                //     var index = caseId.indexOf("/");
                //     caseId = caseId.slice(0, index) + "-" + caseId.slice(index + 1);
                // }
                this.getView().getModel("CIF").read("/CIFormSet(CaseId='" + caseId + "')", {
                    urlParameters: {
                        "$expand": "PernrItemSet",
                        // "$select": "LineID,ToCells/CellID,...", // reduce data load
                    },
                    success: (that.getCaseDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            onChangeAction: function (oEvent) {
                if (oEvent.getSource().getSelectedKey()) {
                    oEvent.getSource().setValueState("None");
                    if (oEvent.getSource().getSelectedKey() == "Disciplinary Action") {
                        this.getView().getModel("oGlobalModel").setProperty("/DisciplineVisible", true);
                    } else {
                        this.getView().getModel("oGlobalModel").setProperty("/DisciplineVisible", false);
                    }
                } else {
                    oEvent.getSource().setValueState("Error");
                }
            },
            onAfterRendering: function () {

                sap.ui.core.BusyIndicator.show();

                ["idInputSACDate", "idMeetDate", "dpFdDt1", "dpFdDt", "dpApRBI"].forEach(function (item, index) {
                    that.getView().byId(item).setMaxDate(new Date());
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });
                this.getView().getModel("oGlobalModel").setProperty("/Fraud", false);
                this.getView().getModel("oGlobalModel").setProperty("/Vigilence", false);
                var caseId = this.getView().getModel("oGlobalModel").getProperty("/CaseId");
                if (!caseId) {
                    caseId = "";
                }
                // this.getView().getModel("CIF").read("/CIFormSet(CaseId='" + caseId + "')", {
                //     urlParameters: {
                //         "$expand": "PernrItemSet",
                //         // "$select": "LineID,ToCells/CellID,...", // reduce data load
                //       },
                //   success: (that.getCaseDetailsSuccess),
                //   error: (that._fBackEndInvocationError)
                // });
            },
            onChangeInput: function (oEvent) {
                if (oEvent.getSource().getValue()) {
                    oEvent.getSource().setValueState("None");
                }
            },
            onChangeSelct: function (oEvent) {
                if (oEvent.getSource().getSelectedKey()) {
                    oEvent.getSource().setValueState("None");
                }
            },

            onChangeSelctype: function (oEvent) {
                var value = oEvent.getSource().getSelectedKey();
                if (value) {
                    oEvent.getSource().setValueState("None");
                    if (value === "Administrative") {
                        this.getView().byId("idatype").setVisible(true);
                        this.getView().byId("idremarkstext").setVisible(false);
                    } else if (value === "Others") {
                        this.getView().byId("idatype").setVisible(false);
                        this.getView().byId("idremarkstext").setVisible(true);
                    } else {
                        this.getView().byId("idatype").setVisible(false);
                        this.getView().byId("idremarkstext").setVisible(false);
                    }
                }
            },
            onChangeAmount: function (oEvent) {
                if (isNaN(oEvent.getSource().getValue())) {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                    var sMessage = oResourceBundle.getText("validaAmount");
                    this.getView().byId("idClaimAmount").setValueState("Error");
                    this.getView().getModel("FestivalAdvLocalMDL").setProperty("/FestadvMonthlyinstallment", "");
                    MessageBox.error(
                        sMessage,
                        {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        }
                    );
                } else {
                    oEvent.getSource().setValueState("None");
                    oEvent.getSource().setValue(parseFloat(oEvent.getSource().getValue()).toFixed(2));
                }
            },
            onChangeDate: function (oEvent) {
                var id = oEvent.getParameter("id");
                var bValid = oEvent.getParameter("valid");
                if (!bValid) {
                    sap.m.MessageBox.show("Enter a valid to search");
                    oEvent.getSource().setValueState("Error");
                    return;
                } else {
                    oEvent.getSource().setValueState("None");
                    if (id.includes("dpFdDt1")) {
                        var frauddate = new Date(oEvent.getSource().getDateValue());
                        that.getView().byId("dpFdDt").setMinDate(frauddate);
                    } else if (id.includes("dpFdDt")) {
                        var frauddate = new Date(oEvent.getSource().getDateValue());
                        that.getView().byId("dpApRBI").setMinDate(frauddate);
                    } else if (id.includes("idInputSACDate")) {
                        var hosacddate = new Date(oEvent.getSource().getDateValue());
                        that.getView().byId("idMeetDate").setMinDate(hosacddate);
                    }
                }
            },
            getCaseDetailsSuccess: function (oData) {
                that.getView().getModel("oPernrModel").setData(oData.PernrItemSet.results);
                if (oData.PernrItemSet.results.length == 0) {
                    that.onAddPernr();
                }
                oData.ZoneCase = Number(oData.ZoneCase).toString();
                if (oData.ZoneCase === "0") {
                    oData.ZoneCase = "";
                }
                oCaseModel = new JSONModel(oData);
                that.getView().setModel(oCaseModel, "oCaseModel");
                oCaseModel.setDefaultBindingMode("TwoWay");
                if (sap.ushell.services) {
                    var semObjId = sap.ushell.services.AppConfiguration.getCurrentApplication().sFixedShellHash;
                }
                else {
                    var semObjId = "cd";
                    // var semObjId = "#DMCellRCIF-change";
                }
                // var semObjId = "cd";
                // var semObjId = "#DMCellRCIF-change";
                // if (semObjId !== "#DMCellRCIF-change") {
                if (semObjId == "#masterdmcell-display") {
                    if (oData.CaseStatus === "Case Documented" ||
                        oData.CaseStatus === "Contemplated") {
                        that.getView().getModel("oGlobalModel").setProperty("/editable", false);
                        that.getView().byId("idSave").setVisible(false);
                        that.getView().byId("idForward").setVisible(false);
                        that.getView().byId("idSubmit").setVisible(false);
                    } else {
                        that.getView().getModel("oGlobalModel").setProperty("/editable", true);
                        that.getView().byId("idSave").setVisible(true);
                        that.getView().byId("idSave").setEnabled(true);
                        that.getView().byId("idForward").setVisible(true);
                        that.getView().byId("idForward").setEnabled(true);
                        that.getView().byId("idSubmit").setVisible(false);
                    }
                } else {
                    if (oData.CaseStatus === "Case Documented") {
                        that.getView().getModel("oGlobalModel").setProperty("/editable", true);
                        that.getView().byId("idSave").setVisible(true);
                        that.getView().byId("idSave").setEnabled(true);
                        that.getView().byId("idForward").setVisible(false);
                        that.getView().byId("idSubmit").setVisible(true);
                        that.getView().byId("idSubmit").setEnabled(true);
                    } else if (oData.CaseStatus === "Contemplated") {
                        that.getView().getModel("oGlobalModel").setProperty("/editable", false);
                        that.getView().byId("idSave").setVisible(false);
                        that.getView().byId("idForward").setVisible(false);
                        that.getView().byId("idSubmit").setVisible(false);
                    } else {
                        that.getView().getModel("oGlobalModel").setProperty("/editable", true);
                        that.getView().byId("idSave").setVisible(false);
                        that.getView().byId("idSave").setEnabled(false);
                        that.getView().byId("idForward").setVisible(false);
                        that.getView().byId("idSubmit").setVisible(false);
                        that.getView().byId("idSubmit").setEnabled(false);
                    }
                }
                if (oData.FraudCase === "Yes") {
                    that.getView().getModel("oGlobalModel").setProperty("/Fraud", true);
                }
                if (oData.CaseFwdAuth === "VIG Dept") {
                    that.getView().getModel("oGlobalModel").setProperty("/Vigilence", true);
                } else if (oData.CaseFwdAuth === "Other Source") {
                    that.getView().byId("idOtherFWA").setVisible(true);
                    that.getView().byId("idInputOtherFWA").setVisible(true);
                }
                if (oData.CaseType === "Administrative") {
                    that.getView().byId("idatype").setVisible(true);
                    that.getView().byId("idremarkstext").setVisible(false);
                } else if (oData.CaseType === "Others") {
                    that.getView().byId("idatype").setVisible(false);
                    that.getView().byId("idremarkstext").setVisible(true);
                } else {
                    that.getView().byId("idatype").setVisible(false);
                    that.getView().byId("idremarkstext").setVisible(false);
                }

                if (oData.HosacMosacOt) {
                    if (oData.HosacMosacOt === "Others") {
                        that.getView().byId("idComments").setVisible(true);
                        that.getView().byId("idInputComments").setVisible(true);
                        that.getView().byId("idSACdate").setVisible(false);
                        that.getView().byId("idInputSACDate").setVisible(false);
                    } else {
                        that.getView().byId("idComments").setVisible(false);
                        that.getView().byId("idInputComments").setVisible(false);
                        that.getView().byId("idSACdate").setVisible(true);
                        that.getView().byId("idInputSACDate").setVisible(true);
                    }
                }

                if (oData.HosacMosacOtDt) {
                    // var hosacddate = new Date(oEvent.getSource().getDateValue());
                    that.getView().byId("idMeetDate").setMinDate(oData.HosacMosacOtDt);
                }

                if (oData.FraudDetection) {
                    // var frauddate = new Date(oEvent.getSource().getDateValue());
                    that.getView().byId("dpFdDt").setMinDate(oData.FraudDetection);
                }
                if (oData.FraudDeclaration) {
                    // var frauddate = new Date(oEvent.getSource().getDateValue());
                    that.getView().byId("dpApRBI").setMinDate(oData.FraudDeclaration);
                }

                if (oData.ForwardTo === "Zonal Office") {
                    that.getView().byId("idInputZone").setVisible(true);
                    that.getView().byId("idZone").setVisible(true);
                    that.getView().byId("idZoneText").setVisible(true);
                } else {
                    that.getView().byId("idInputZone").setVisible(false);
                    that.getView().byId("idZone").setVisible(false);
                    that.getView().byId("idZoneText").setVisible(false);
                }

                that.getattachments(oData.CaseId);
            },

            getattachments: function (CaseId) {
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("CaseId", sap.ui.model.FilterOperator.EQ, CaseId));
                sap.ui.core.BusyIndicator.show();
                that.getView().getModel("CIF").read("/AttachmentSet", {
                    filters: aFilters,
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        AttachmentModel = new sap.ui.model.json.JSONModel();
                        AttachmentModel.setData([]);
                        that.getView().setModel(AttachmentModel, "AttachmentModel");
                        // that.getView().byId("UploadCollection").removeAllItems();
                        that.getView().getModel("AttachmentModel").setData(oData.results);
                        that.getView().getModel("AttachmentModel").refresh();
                        that.getView().getModel("AttachmentModel").updateBindings();
                        // that.getView().byId("UploadCollection").getBinding("items").refresh();
                    },
                    error: (that._fBackEndInvocationError)
                });
            },

            onChangeCaseFWA: function (oEvent) {
                var value = oEvent.getSource().getSelectedKey();
                if (value) {
                    oEvent.getSource().setValueState("None");
                    if (value === "Other Source") {
                        this.getView().byId("idOtherFWA").setVisible(true);
                        this.getView().byId("idInputOtherFWA").setVisible(true);
                    } else {
                        this.getView().byId("idOtherFWA").setVisible(false);
                        this.getView().byId("idInputOtherFWA").setVisible(false);
                        if (oEvent.getSource().getSelectedKey() === "VIG Dept") {
                            this.getView().getModel("oGlobalModel").setProperty("/Vigilence", true);
                        } else {
                            this.getView().getModel("oGlobalModel").setProperty("/Vigilence", false);
                        }
                    }
                }
            },
            onChangeSAC: function (oEvent) {
                var value = oEvent.getSource().getSelectedKey();
                if (value) {
                    oEvent.getSource().setValueState("None");
                }
                if (value === "Others" || value == "") {
                    this.getView().byId("idComments").setVisible(true);
                    this.getView().byId("idInputComments").setVisible(true);
                    this.getView().byId("idSACdate").setVisible(false);
                    this.getView().byId("idInputSACDate").setVisible(false);
                    this.getView().byId("idInputSACDate").setValue("");
                    this.getView().byId("idMeetDate").setValue("");
                } else {
                    this.getView().byId("idComments").setVisible(false);
                    this.getView().byId("idInputComments").setVisible(false);
                    this.getView().byId("idSACdate").setVisible(true);
                    this.getView().byId("idInputSACDate").setVisible(true);
                }
                // }
            },
            onChangeFwdTo: function (oEvent) {
                var value = oEvent.getSource().getSelectedKey();
                if (value) {
                    oEvent.getSource().setValueState("None");
                    if (value === "Zonal Office") {
                        this.getView().byId("idZone").setVisible(true);
                        this.getView().byId("idInputZone").setVisible(true);
                        this.getView().byId("idZoneText").setVisible(true);
                    } else {
                        this.getView().byId("idZone").setVisible(false);
                        this.getView().byId("idInputZone").setVisible(false);
                        this.getView().byId("idZoneText").setVisible(false);
                        this.getView().byId("idInputZone").setValue("");
                        this.getView().byId("idZoneText").setText("")
                    }
                }
            },
            onChangeFraud: function (oEvent) {
                var value = oEvent.getSource().getSelectedKey();
                if (value) {
                    oEvent.getSource().setValueState("None");
                    if (value === "Yes") {
                        this.getView().getModel("oGlobalModel").setProperty("/Fraud", true);
                    } else {
                        this.getView().getModel("oGlobalModel").setProperty("/Fraud", false);
                    }
                }
            },
            onPressSave: function () {
                // if (sap.ushell.services) {
                //     var semObjId = sap.ushell.services.AppConfiguration.getCurrentApplication().sFixedShellHash;
                // }
                // else {
                //     var semObjId = "cd";
                //     // var semObjId = "#DMCellRCIF-change";
                // }
                // // var semObjId = "#DMCellRCIF - change";
                // // var semObjId = "cd";
                // if (semObjId !== "#DMCellRCIF-change") {
                //     this.ActionType = "S";
                // } else {
                this.ActionType = "RS";
                // }
                this.onCreateCase();
            },
            onPressForward: function (oEvent) {
                if (oEvent.getSource().getText() === "Submit") {
                    that.text = "submitted";
                    this.ActionType = "FS";
                } else {
                    that.text = "forwarded";
                    this.ActionType = "F";
                }
                if (this.validateForm() &&
                    this.validatePernr()) {

                    this.onCreateCase();
                }
            },
            validatePernr: function () {
                var items = this.getView().byId("idPernrTable").getItems();
                if (items.length > 0) {
                    for (var i = 0; i < items.length; i++) {
                        var obj = items[i].getBindingContext("oPernrModel").getObject();

                        //     if (obj.Pernr == null || obj.Pernr == "") {

                        //         items[i].getCells()[0].setValueState("Error");
                        //         var sMessage = "Please enter the Pernr";
                        //         sap.m.MessageBox.error(
                        //             sMessage, {
                        //             //   styleClass: bCompact ? "sapUiSizeCompact" : ""
                        //         });
                        //         return false;
                        //     } else{
                        //         items[i].getCells()[0].setValueState("None");  
                        //     }
                        //     if (obj.StaffStatus == null || obj.StaffStatus == "") {
                        //         items[i].getCells()[9].setValueState("Error");
                        //         var sMessage = "Please enter the staff status";
                        //         sap.m.MessageBox.error(
                        //             sMessage, {
                        //             //   styleClass: bCompact ? "sapUiSizeCompact" : ""
                        //         });
                        //         return false;
                        //     }
                        //     else{
                        //         items[i].getCells()[9].setValueState("None");  
                        //     }
                        //     if (obj.MisconductZone == null || obj.MisconductZone == "") {
                        //         items[i].getCells()[10].setValueState("Error");
                        //         var sMessage = "Please enter the Misconduct zone";
                        //         sap.m.MessageBox.error(
                        //             sMessage, {
                        //             //   styleClass: bCompact ? "sapUiSizeCompact" : ""
                        //         });
                        //         return false;
                        //     }
                        //     else{
                        //         items[i].getCells()[10].setValueState("None");  
                        //     }
                        //     if (obj.MisconductBranch == null || obj.MisconductBranch == "") {
                        //         items[i].getCells()[12].setValueState("Error");
                        //         var sMessage = "Please enter the Misconduct branch";
                        //         sap.m.MessageBox.error(
                        //             sMessage, {
                        //             //   styleClass: bCompact ? "sapUiSizeCompact" : ""
                        //         });
                        //         return false;
                        //     }
                        //     else{
                        //         items[i].getCells()[12].setValueState("None");  
                        //     }
                        //     if (obj.MiscndctDetails == null || obj.MiscndctDetails == "") {
                        //         items[i].getCells()[14].setValueState("Error");
                        //         var sMessage = "Please enter the misconduct details";
                        //         sap.m.MessageBox.error(
                        //             sMessage, {
                        //             //   styleClass: bCompact ? "sapUiSizeCompact" : ""
                        //         });
                        //         return false;
                        //     }
                        //     else{
                        //         items[i].getCells()[14].setValueState("None");  
                        //     }
                        // }


                        // obj.StaffStatus, obj.MisconductZone, obj.MisconductBranch, obj.MiscndctDetails


                        [obj.Pernr].every(function (item) {
                            if (item == null || item == "") {
                                switch (item) {
                                    case obj.Pernr:
                                        items[i].getCells()[0].setValueState("Error");
                                        var sMessage = "Please enter the Pernr";
                                        sap.m.MessageBox.error(
                                            sMessage, {
                                            //   styleClass: bCompact ? "sapUiSizeCompact" : ""
                                        });
                                        return false;
                                    // case obj.StaffStatus:
                                    //     items[i].getCells()[9].setValueState("Error");
                                    //     var sMessage = "Please enter the staff status";
                                    //     sap.m.MessageBox.error(
                                    //         sMessage, {
                                    //         //   styleClass: bCompact ? "sapUiSizeCompact" : ""
                                    //     });
                                    //     return false;
                                    // case obj.MisconductZone:
                                    //     items[i].getCells()[10].setValueState("Error");
                                    //     var sMessage = "Please enter the Misconduct zone";
                                    //     sap.m.MessageBox.error(
                                    //         sMessage, {
                                    //         //   styleClass: bCompact ? "sapUiSizeCompact" : ""
                                    //     });
                                    //     return false;
                                    // case obj.MisconductBranch:
                                    //     items[i].getCells()[12].setValueState("Error");
                                    //     var sMessage = "Please enter the Misconduct branch";
                                    //     sap.m.MessageBox.error(
                                    //         sMessage, {
                                    //         //   styleClass: bCompact ? "sapUiSizeCompact" : ""
                                    //     });
                                    //     return false;
                                    // case obj.MiscndctDetails:
                                    //     items[i].getCells()[14].setValueState("Error");
                                    //     var sMessage = "Please enter the misconduct details";
                                    //     sap.m.MessageBox.error(
                                    //         sMessage, {
                                    //         //   styleClass: bCompact ? "sapUiSizeCompact" : ""
                                    //     });
                                    //     return false;
                                }
                            } else {
                                return true;
                            }

                        });
                    }
                    return true;
                } else {
                    var sMessage = "Please enter atleast one pernr details";
                    sap.m.MessageBox.error(
                        sMessage, {
                        // styleClass: bCompact ? "sapUiSizeCompact" : ""
                    });
                    return false;
                }
                // return true;
            },
            validateForm: function () {
                var mandFields;
                mandFields = ["idCaseFWA", "selcasecat", "selCtype", "selFcase", "selFto"];


                if (this.validateArray(mandFields)) {

                    debugger;
                    mandFields = ["idAccount"];
                    if (that.getView().byId("idInputOtherFWA").getVisible()) {
                        mandFields.push("idInputOtherFWA");
                    }

                    if (that.getView().byId("idremarkstext").getVisible()) {
                        mandFields.push("idremarkstext");
                    }
                    if (this.validateInput(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return false;
                }
            },
            validateInput: function (mandFields) {
                var flag = false;
                mandFields.every(function (item) {
                    if (that.getView().byId(item).getValue() == null ||
                        that.getView().byId(item).getValue() == "") {
                        that.getView().byId(item).setValueState("Error");
                        var sMessage = "Please enter all mandatory fields to submit the request";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        flag = true;
                        return false;
                    } else {
                        // if (that.validateDependancies(item)) {
                        return true;
                        // } else {
                        //   flag = true;
                        //   return false;
                        // }
                    }
                });
                if (!flag) {
                    return true;
                }
            },
            validateVigilance: function (mandFields) {
                if (this.getView().getModel("oGlobalModel").getProperty("/Vigilence") === true) {
                    mandFields = ["idVigilanceRefNo"];
                    if (this.validateInput(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },
            validateSAC: function (mandFields) {
                if (this.getView().byId("selHosac").getSelectedKey() === "Others") {
                    mandFields = ["idInputComments"];
                    if (this.validateInput(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    mandFields = ["idInputSACDate"];
                    if (this.validateInput(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                }
            },
            validateFraud: function (mandFields) {
                if (this.getView().getModel("oGlobalModel").getProperty("/Fraud") === true) {
                    mandFields = ["idFraudNo", "idAmount", "dpFdDt1"];
                    if (this.validateInput(mandFields)) {
                        if (this.getView().byId("chk2_7003").getSelected() ||
                            this.getView().byId("chk2_7001").getSelected() ||
                            this.getView().byId("chk1_7005").getSelected()
                        ) {
                            var declarationDate = this.getView().byId("dpFdDt").getDateValue();
                            var detectionDate = this.getView().byId("dpFdDt1").getDateValue();
                            var reportedDate = this.getView().byId("dpApRBI").getDateValue();
                            if (declarationDate < detectionDate ||
                                reportedDate < declarationDate) {
                                var sMessage = "Fraud Declaration date can't be greater than Fraud detection date and Fraud reported date";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return false;

                            } else {
                                return true;
                            }

                        } else {
                            var sMessage = "Please select one or more of the Fraud committed by Checkboxes";
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                            return false;
                        }
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },
            validateArray: function (array) {
                var flag = false;
                array.every(function (item) {
                    if (that.getView().byId(item).getSelectedKey() == null ||
                        that.getView().byId(item).getSelectedKey() == "") {
                        that.getView().byId(item).setValueState("Error");
                        var sMessage = "Please enter all mandatory fields to submit the request";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        flag = true;
                        return false;
                    } else {
                        if (that.validateDependancies(item)) {
                            return true;
                        } else {
                            flag = true;
                            return false;
                        }
                    }
                });
                if (!flag) {
                    return true;
                }
            },
            validateDependancies: function (item) {
                switch (item) {
                    case "selFcase":
                        if (that.validateFraud()) {
                            return true;
                        } else {
                            // flag = true;
                            return false;
                        }
                        break;
                    // case "idCaseFWA":
                    //     if (that.validateVigilance()) {
                    //         return true;
                    //     } else {
                    //         // flag = true;
                    //         return false;
                    //     }
                    //     break;
                    case "selHosac":
                        if (that.validateSAC()) {
                            return true;
                        } else {
                            // flag = true;
                            return false;
                        }
                        break;
                    case "selFto":
                        if (this.getView().byId("selFto").getSelectedKey() === "Zonal Office") {
                            var array = ["idInputZone"];
                            if (that.validateInput(array)) {
                                return true;
                            } else {
                                return false;
                            }
                        } else {
                            return true;
                        }
                    default:
                        return true;
                        break;
                }
            },
            onCreateCase: function () {

                var caseModel = that.getView().getModel("oCaseModel");
                if (!oCaseModel) {
                    oCaseModel = new JSONModel();
                    that.getView().setModel(oCaseModel, "oCaseModel");
                } else {
                    var caseData = caseModel.getData();
                    caseData = caseModel.getJSON();
                }
                var jModel = new sap.ui.model.json.JSONModel();


                jModel.setJSON(caseData);

                jModel.oData.ActionType = this.ActionType;
                // if (!jModel.oData.CaseId) {
                //     var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance(
                //         {
                //             pattern: "yyyyMMddHHmmss",
                //         }
                //     );
                //     this.caseId = "DMCASE" + oDateTimeInstance.format(new Date());
                //     that.getView().getModel("oCaseModel").setProperty("/CaseId", this.caseId);
                //     jModel.oData.CaseId = this.caseId;
                // } else {
                //     this.caseId = jModel.oData.CaseId;
                // }
                // if (this.ActionType === "F") {

                //     this.caseId = jModel.oData.CaseId;
                // }
                if (jModel.oData.IacMeetingDate) {
                    jModel.oData.IacMeetingDate = new Date(jModel.oData.IacMeetingDate);
                }
                if (jModel.oData.FraudDetection) {
                    jModel.oData.FraudDetection = new Date(jModel.oData.FraudDetection);
                }
                if (jModel.oData.FraudDeclaration) {
                    jModel.oData.FraudDeclaration = new Date(jModel.oData.FraudDeclaration);
                }
                if (jModel.oData.FraudReported) {
                    jModel.oData.FraudReported = new Date(jModel.oData.FraudReported);
                }
                if (jModel.oData.HosacMosacOtDt) {
                    jModel.oData.HosacMosacOtDt = new Date(jModel.oData.HosacMosacOtDt);
                }
                if (jModel.oData.CaseCreationDate) {
                    jModel.oData.CaseCreationDate = new Date(jModel.oData.CaseCreationDate);
                }
                if (jModel.oData.LastChangeDate) {
                    jModel.oData.LastChangeDate = new Date(jModel.oData.LastChangeDate);
                }
                if (jModel.oData.RvwSubmitDate) {
                    jModel.oData.RvwSubmitDate = new Date(jModel.oData.RvwSubmitDate);
                }
                if (jModel.oData.ForwardDate) {
                    jModel.oData.ForwardDate = new Date(jModel.oData.ForwardDate);
                }

                if (sap.ushell.Container) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser = "DEFAULT_USER") {
                        jModel.oData.Loginpernr = "14295";
                    }
                    else {
                        var sPernr = fnGetuser.substring(2, 7);
                        jModel.oData.Loginpernr = sPernr;
                    }
                }
                else {
                    jModel.oData.Loginpernr = "14295";
                }

                jModel.oData.PernrItemSet = [];
                var pernritem = this.getView().getModel("oPernrModel").getData();

                for (let index = 0; index < pernritem.length; index++) {

                    for (let index1 = 0; index1 < pernritem.length; index1++) {
                        if (index1 != index) {
                            if (pernritem[index1].Pernr == pernritem[index].Pernr) {
                                sap.m.MessageBox.error("Duplicate Pernr Exists");
                                return;
                            }
                        }
                    }
                }
                for (let index = 0; index < pernritem.length; index++) {
                    if (pernritem[index].Pernr != null) {
                        jModel.oData.PernrItemSet.push(pernritem[index]);
                    }
                }

                sap.ui.core.BusyIndicator.show();
                this.getView().getModel("CIF").create("/CIFormSet", jModel.oData, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.caseId = oData.CaseId;
                        that.getView().getModel("oCaseModel").setProperty("/CaseId", this.caseId);
                        if (this.ActionType === "S" ||
                            this.ActionType === "RS") {
                            this.submitAttachments();
                            sap.m.MessageBox.success("Case Id " + oData.CaseId + " has been successfully saved");
                        } else if (this.ActionType === "F" ||
                            this.ActionType === "FS") {
                            this.submitAttachments();
                            sap.m.MessageBox.success("Case Id " + oData.CaseId + " has been successfully " + that.text);
                            this.getView().byId("idForward").setEnabled(false);
                            this.getView().byId("idSave").setEnabled(false);
                            this.getView().byId("idSubmit").setEnabled(false);
                            this.getView().getModel("oGlobalModel").setProperty("/editable", false);
                        }
                    }.bind(this),
                    error: (that._fBackEndInvocationError)
                });

            },
            // _fBackEndInvocationError: function (oData, response) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var sMsg;
            //     if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
            //         sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
            //     } else {
            //         sMsg = response.responseText;
            //     }
            //     sap.m.MessageBox.error(sMsg);
            // },


            //Error call fn
            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;

                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;

                }
                sap.m.MessageBox.error(sMsg);
            },

            onValueHelpBranch: function (oEvent) {
                // if (oEvent.getParameter("id").includes("idPernrTable")) {
                //   itemzone=true;
                branchitemnumber = oEvent.getSource().getParent().getParent().indexOfItem(oEvent.getSource().getParent());
                // }
                var tabledata = this.getView().getModel("oPernrModel").getData();
                var sZone = tabledata[branchitemnumber].MisconductZone;

                var aFilters = [];
                if (sZone != null && sZone != "")
                    aFilters.push(new sap.ui.model.Filter({
                        filters: [
                            new sap.ui.model.Filter({ path: "Zone", operator: sap.ui.model.FilterOperator.EQ, value1: sZone }),
                        ],
                        and: false
                    }));
                this.getView().getModel("CIF").read("/BranchSet", {
                    filters: aFilters,
                    success: function (oData) {
                        var oBranchModel = new JSONModel(oData.results);
                        this.getView().setModel(oBranchModel, "oBranchModel");
                        oBranchModel.setDefaultBindingMode("TwoWay");
                    }.bind(this),
                    error: (that._fBackEndInvocationError)
                });
                this.oValueHelpModel = this.getOwnerComponent().getModel();
                // if (!this._oValueHelpDialogZone) {
                this._oValueHelpDialogBranch = sap.ui.xmlfragment("EmpFrag",
                    "zmdmcell.Fragment.BranchValueHelp",
                    this
                );
                // }
                this.getView().addDependent(this._oValueHelpDialogBranch);
                this._oValueHelpDialogBranch.open();
            },

            onConfirmBranch: function (oEvent) {

                var tabledata = this.getView().getModel("oPernrModel").getData();
                tabledata[branchitemnumber].MisconductBranch = oEvent.getSource().getBindingContext("oBranchModel").getProperty("ZBranch");
                tabledata[branchitemnumber].MisconductBranchDesc = oEvent.getSource().getBindingContext("oBranchModel").getProperty("BranchText");
                tabledata[branchitemnumber].MisconductZone = oEvent.getSource().getBindingContext("oBranchModel").getProperty("Zone");
                this.getView().getModel("oPernrModel").setData(tabledata);

                sap.ui.core.Fragment.byId("EmpFrag", "idSrchbranch").setValue(null);
                sap.ui.core.Fragment.byId("EmpFrag", "idbranch").setValue(null);
                // var sZone = sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(null);
                // var sZoneText = sap.ui.core.Fragment.byId("EmpFrag", "idSPf").setValue(null);
                this._oValueHelpDialogBranch.destroy();
            },

            fnCancelBranch: function () {
                this._oValueHelpDialogBranch.destroy();
            },

            onValueHelpZone: function (oEvent) {
                if (oEvent.getParameter("id").includes("idPernrTable")) {
                    itemzone = true;
                    zoneitemnumber = oEvent.getSource().getParent().getParent().indexOfItem(oEvent.getSource().getParent());
                }
                this.getView().getModel("CIF").read("/ZoneSet", {
                    success: function (oData) {
                        var oZoneModel = new JSONModel(oData.results);
                        this.getView().setModel(oZoneModel, "oZoneModel");
                        oZoneModel.setDefaultBindingMode("TwoWay");
                    }.bind(this),
                    error: (that._fBackEndInvocationError)
                });
                this.oValueHelpModel = this.getOwnerComponent().getModel();
                // if (!this._oValueHelpDialogZone) {
                this._oValueHelpDialogZone = sap.ui.xmlfragment("EmpFrag",
                    "zmdmcell.Fragment.ZoneValueHelp",
                    this
                );
                // }
                this.getView().addDependent(this._oValueHelpDialogZone);
                this._oValueHelpDialogZone.open();
            },

            onAdminActionHelp: function (oEvent) {
                // if (oEvent.getParameter("id").includes("idPernrTable")) {
                //     itemzone = true;
                AAitemnumber = oEvent.getSource().getParent().getParent().indexOfItem(oEvent.getSource().getParent());
                var tabledata = this.getView().getModel("oPernrModel").getData();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, tabledata[AAitemnumber].Pernr));
                this.getView().getModel("CIF").read("/AdminRefNoSet", {
                    filters: aFilters,
                    success: function (oData) {
                        var oAAModel = new JSONModel(oData.results);
                        this.getView().setModel(oAAModel, "oAAModel");
                        oAAModel.setDefaultBindingMode("TwoWay");
                    }.bind(this),
                    error: (that._fBackEndInvocationError)
                });
                this.oValueHelpModel = this.getOwnerComponent().getModel();
                // if (!this._oValueHelpDialogAA) {
                this._oValueHelpDialogAA = sap.ui.xmlfragment("EmpFrag",
                    "zmdmcell.Fragment.AAValueHelp",
                    this
                );
                // }
                this.getView().addDependent(this._oValueHelpDialogAA);
                this._oValueHelpDialogAA.open();
            },

            onConfirmZone: function (oEvent) {
                if (itemzone) {
                    var tabledata = this.getView().getModel("oPernrModel").getData();
                    tabledata[zoneitemnumber].MisconductZone = oEvent.getSource().getBindingContext("oZoneModel").getProperty("Zzone");
                    tabledata[zoneitemnumber].MisconductZoneDesc = oEvent.getSource().getBindingContext("oZoneModel").getProperty("ZzoneText");
                    this.getView().getModel("oPernrModel").setData(tabledata);
                    itemzone = false;
                } else {
                    this.getView().byId("idInputZone").setValueState("None");
                    this.getView().byId("idInputZone").setValue(oEvent.getSource().getBindingContext("oZoneModel").getProperty("Zzone"));
                    this.getView().byId("idZoneText").setText(oEvent.getSource().getBindingContext("oZoneModel").getProperty("ZzoneText"));
                }
                var sZone = sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(null);
                var sZoneText = sap.ui.core.Fragment.byId("EmpFrag", "idSPf").setValue(null);
                this._oValueHelpDialogZone.destroy();
            },

            onConfirmAA: function (oEvent) {
                // if (AAitemnumber) {
                var tabledata = this.getView().getModel("oPernrModel").getData();
                tabledata[AAitemnumber].AdminRefNo = oEvent.getSource().getBindingContext("oAAModel").getProperty("AdminRef");
                // tabledata[AAitemnumber].MisconductZoneDesc = oEvent.getSource().getBindingContext("oZoneModel").getProperty("ZzoneText");
                this.getView().getModel("oPernrModel").setData(tabledata);
                // itemzone = false;
                // } else {
                //     this.getView().byId("idInputZone").setValueState("None");
                //     this.getView().byId("idInputZone").setValue(oEvent.getSource().getBindingContext("oZoneModel").getProperty("Zzone"));
                //     this.getView().byId("idZoneText").setText(oEvent.getSource().getBindingContext("oZoneModel").getProperty("ZzoneText"));
                // }
                var sZone = sap.ui.core.Fragment.byId("EmpFrag", "idaa").setValue(null);
                var sZoneText = sap.ui.core.Fragment.byId("EmpFrag", "idAAText").setValue(null);
                this._oValueHelpDialogAA.destroy();
            },

            fnCancelAA: function () {
                this._oValueHelpDialogAA.destroy();
            },

            fnCancelZone: function () {
                this._oValueHelpDialogZone.destroy();
            },

            // onSearch function for F4
            onSearchZone: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var sZone = sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").getValue();
                var sZoneText = sap.ui.core.Fragment.byId("EmpFrag", "idSPf").getValue();
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Zzone", sap.ui.model.FilterOperator.Contains, sZone));
                aFilters.push(new sap.ui.model.Filter("ZzoneText", sap.ui.model.FilterOperator.Contains, sZoneText));
                // aFilters.push(new sap.ui.model.Filter({
                //     filters: [
                //         new sap.ui.model.Filter({ path: "Zzone", operator: sap.ui.model.FilterOperator.Contains, value1: sZone }),
                //         new sap.ui.model.Filter({ path: "ZzoneText", operator: sap.ui.model.FilterOperator.Contains, value1: sZoneText })
                //     ]
                // }));
                this.getView().getModel("CIF").read("/ZoneSet", {
                    filters: aFilters,
                    success: function (oData) {
                        var oZoneModel = new JSONModel(oData.results);
                        this.getView().setModel(oZoneModel, "oZoneModel");
                        oZoneModel.setDefaultBindingMode("TwoWay");
                    }.bind(this),
                    error: (that._fBackEndInvocationError)
                });
            },

            onSearchAA: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var sAA = sap.ui.core.Fragment.byId("EmpFrag", "idaa").getValue();
                var sAAText = sap.ui.core.Fragment.byId("EmpFrag", "idAAText").getValue();
                var tabledata = this.getView().getModel("oPernrModel").getData();
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, tabledata[AAitemnumber].Pernr));
                aFilters.push(new sap.ui.model.Filter("Zzone", sap.ui.model.FilterOperator.Contains, sAA));
                aFilters.push(new sap.ui.model.Filter("ZzoneText", sap.ui.model.FilterOperator.Contains, sAAText));
                // aFilters.push(new sap.ui.model.Filter({
                //     filters: [
                //         new sap.ui.model.Filter({ path: "Zzone", operator: sap.ui.model.FilterOperator.Contains, value1: sZone }),
                //         new sap.ui.model.Filter({ path: "ZzoneText", operator: sap.ui.model.FilterOperator.Contains, value1: sZoneText })
                //     ]
                // }));
                this.getView().getModel("CIF").read("/AdminRefNoSet", {
                    filters: aFilters,
                    success: function (oData) {
                        var oAAModel = new JSONModel(oData.results);
                        this.getView().setModel(oAAModel, "oAAModel");
                        oAAModel.setDefaultBindingMode("TwoWay");
                    }.bind(this),
                    error: (that._fBackEndInvocationError)
                });
            },

            onSearchBranch: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var sBranch = sap.ui.core.Fragment.byId("EmpFrag", "idSrchbranch").getValue();
                var sBranchText = sap.ui.core.Fragment.byId("EmpFrag", "idbranch").getValue();

                var tabledata = this.getView().getModel("oPernrModel").getData();
                var sZone = tabledata[branchitemnumber].MisconductZone;

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Zone", sap.ui.model.FilterOperator.EQ, sZone));
                aFilters.push(new sap.ui.model.Filter("ZBranch", sap.ui.model.FilterOperator.Contains, sBranch));
                aFilters.push(new sap.ui.model.Filter("BranchText", sap.ui.model.FilterOperator.Contains, sBranchText));
                // aFilters.push(new sap.ui.model.Filter({
                //     filters: [
                //         new sap.ui.model.Filter({ path: "Zone", operator: sap.ui.model.FilterOperator.Contains, value1: sZone }),
                //         new sap.ui.model.Filter({ path: "ZBranch", operator: sap.ui.model.FilterOperator.Contains, value1: sBranch }),
                //         new sap.ui.model.Filter({ path: "BranchText", operator: sap.ui.model.FilterOperator.Contains, value1: sBranchText })
                //     ],
                //     and: false
                // }));
                this.getView().getModel("CIF").read("/BranchSet", {
                    filters: aFilters,
                    success: function (oData) {
                        var oBranchModel = new JSONModel(oData.results);
                        this.getView().setModel(oBranchModel, "oBranchModel");
                        oBranchModel.setDefaultBindingMode("TwoWay");
                    }.bind(this),
                    error: (that._fBackEndInvocationError)
                });
            },

            //upload Collection
            onChange: function (oEvent) {
                var oDataModel = this.getView().getModel("CIF");
                var oData = oDataModel.getData();
                var oUploadCollection = oEvent.getSource();
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                oDataModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                var attachments = [];
                attachments.push(oEvent.getParameters().files[0]);
                var token = oCustomerHeaderToken.getProperty("value");
                attachments[0].CaseId = this.caseId;
                attachments[0].FileName = attachments[0].name;
                attachments[0].Size = attachments[0].size;
                attachments[0].MimeType = attachments[0].type;
                var attachModel = this.getView().getModel("AttachmentModel").getData();
                attachModel.push(attachments[0]);
            },

            onFileDeleted: function (oEvent) {
                var attachments = {};
                var oDataModel = this.getView().getModel("CIF");
                var CaseId = this.getView().getModel("oCaseModel").getProperty("/CaseId");
                var FileName = oEvent.getSource().getFileName();
                this.FileName = FileName;
                attachments.CaseId = CaseId;
                attachments.FileName = FileName;
                var attachModel = that.getView().getModel("AttachmentModel").getData();
                for (let index = 0; index < attachModel.length; index++) {
                    if (attachModel[index].FileName == this.FileName) {
                        this.deleteindex = index;
                    }

                }
                if (CaseId) {
                    var index = CaseId.indexOf("/");
                    CaseId = CaseId.slice(0, index) + "-" + CaseId.slice(index + 1);
                    this.slug = CaseId + "|" + FileName;
                    var e = {
                        "x-csrf-token": oDataModel.getSecurityToken(),
                        slug: this.slug
                    }
                    jQuery.ajax({
                        type: "DELETE",
                        url: oDataModel.sServiceUrl + "/AttachmentSet(CaseId='" + CaseId + "',FileName='" + FileName + "')",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: attachments,
                        async: true,
                        success: function (oData, response) {
                            // var attachModel = that.getView().getModel("AttachmentModel").getData();
                            attachModel.splice(that.deleteindex, 1);
                            that.getView().getModel("AttachmentModel").setData(attachModel);
                        },
                        error: function (error, response) {
                        }
                    })
                }
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                if (cFiles > 0) {
                    oUploadCollection.upload();
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oSlug);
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
            submitAttachments: function () {
                var that = this;
                var attachments = this.getView().getModel("AttachmentModel").getData();
                var oDataModel = this.getView().getModel("CIF");
                for (var i in attachments) {
                    if (!attachments[i].Uri) {
                        attachments[i].CaseId = this.caseId;
                        this.slug = this.caseId + "|" + attachments[i].FileName;
                        var e = {
                            "x-csrf-token": oDataModel.getSecurityToken(),
                            slug: this.slug
                        }
                        jQuery.ajax({
                            type: "POST",
                            url: oDataModel.sServiceUrl + "/AttachmentSet",
                            headers: e,
                            cache: false,
                            contentType: false,
                            processData: false,
                            data: attachments[i],
                            async: true,
                            success: function (oData, response) {
                                that.getattachments(that.caseId);
                                // that.onObjectMatched();
                            },
                            error: function (error, response) {
                                // debugger;
                                // that.getattachments(that.caseId);
                            }
                        })
                    }
                }
            },

            onAddPernr: function () {
                var Model = this.getView().getModel("oPernrModel").getData();
                var casecat = this.getView().byId("selcasecat").getSelectedKey();
                if (casecat == "Individual" && Model.length == 1) {
                    sap.m.MessageBox.error("Cannot enter more than 1 Pernr for Individual Case Category");
                } else {
                    Model.push({
                        Pernr: null,
                        // StaffStatus: null,
                        // MisconductZone: null,
                        // MisconductBranch: null,
                        // MiscndctDetails: null,
                        //   Ename: null,
                        //   Cadre: null,
                        //   Persk: null,
                        //   PresentBranch: null,
                        //   PresentZone: null,
                        //   StaffStatus: null,
                        //   DiscMiscBrnch: null,
                        //   MiscndctBranchText: null,
                        //   DiscMiscZone: null,
                        //   MiscndctZoneText: null,
                        //   MiscndctDetails: null
                    });
                    this.getView().getModel("oPernrModel").setData(Model);
                }

            },
            onDeletePernr: function () {
                var selectedItem = this.getView()
                    .byId("idPernrTable")
                    .getSelectedItem()
                    .getBindingContext("oPernrModel")
                    .getPath()

                    .split("/")[1];
                var oModel = this.getView().getModel("oPernrModel");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel("oPernrModel").setData(oData);
                this.getView().byId("idPernrTable").getSelectedItem().setSelected(false);
            },

            onSwitchUserOk: function (oEvent) {

                this.oPernrDialog.close();
                this.oPernrDialog.destroy();
                this.oPernrDialog = null;


            },
            onSwitchUserCancel: function () {
                this.oPernrDialog.destroy();
                this.oPernrDialog = null;
            },

            onSearch: function (oEvent) {
                // var sValue = oEvent.getParameter("value");
                var sValue = oEvent.mParameters.query;

                if (sValue === "") {
                    sValue = "*";
                }
                var uri = "(p_pernr='" + sValue + "',p_branch='N',p_ZZONE='N')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: "/ZCDS_C_HR_PERNR_F4" + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,
                });
            },
            onConfirm: function (oEvent) {
                this._oValueHelpDialog.destroy();
                var oSelectedItem = oEvent.getParameter("selectedItem");
                var pernr = oEvent.getSource().getBindingContext().getObject().PERNR;
                this.EmpInput.setValue(pernr);

                this.getpernrdetails(pernr);
                // sap.ui.core.BusyIndicator.show();
                // this.getView().getModel("CIF").read("/PernrItemSet(CaseId='',Pernr='" + pernr + "')", {
                //     success: (that.getpernrDetailsSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

            },

            getpernrdetails: function (pernr) {
                sap.ui.core.BusyIndicator.show();
                this.getView().getModel("CIF").read("/PernrItemSet(CaseId='',Pernr='" + pernr + "')", {
                    success: (that.getpernrDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            getpernrDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var tabledata = that.getView().getModel("oPernrModel").getData();
                tabledata[pernritemnumber].Pernr = oData.Pernr;
                tabledata[pernritemnumber].Ename = oData.Ename;
                tabledata[pernritemnumber].Cadre = oData.Cadre;
                tabledata[pernritemnumber].Persk = oData.Persk;
                tabledata[pernritemnumber].PresentBranch = oData.PresentBranch;
                tabledata[pernritemnumber].PresentBranchText = oData.PresentBranchText;
                tabledata[pernritemnumber].PresentZone = oData.PresentZone;
                tabledata[pernritemnumber].PresentZoneText = oData.PresentZoneText;
                tabledata[pernritemnumber].CaseStatus = oData.CaseStatus;
                that.getView().getModel("oPernrModel").setData(tabledata);
            },

            fnCancel: function () {
                this._oValueHelpDialog.destroy();
            },

            onValueHelpPernr: function (oEvent) {
                // this.path = oEvent.getSource().getParent().getBindingContext("AttachModel").getPath();
                pernritemnumber = oEvent.getSource().getParent().getParent().indexOfItem(oEvent.getSource().getParent());

                this.oValueHelpModel = this.getOwnerComponent().getModel(
                    "ValueHelpData"
                );
                this._oValueHelpDialog = sap.ui.xmlfragment(
                    "EmpFrag",
                    "zmdmcell.Fragment.PernrF4Help",
                    this
                );
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                this.pernr = oEvent.getSource().getValue();
                sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(
                    this.pernr
                );
                if (this.pernr === "") {
                    this.pernr = "*";
                }
                var uri =
                    "(p_pernr='" + this.pernr + "',p_branch='N',p_ZZONE='N')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: "/ZCDS_C_HR_PERNR_F4" + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,
                });
            },

            Validatestate: function (oEvent) {
                var id = oEvent.getParameter("id");
                if (oEvent.getParameter("value")) {
                    if (id.includes("idpernr")) {
                        oEvent.getSource().setValueState("None");
                        pernritemnumber = oEvent.getSource().getParent().getParent().indexOfItem(oEvent.getSource().getParent());
                        this.getpernrdetails(oEvent.getParameter("value"));
                    } else if (id.includes("idcasestatus")) {
                        oEvent.getSource().setValueState("None");
                    } else if (id.includes("idzone")) {
                        oEvent.getSource().setValueState("None");
                    } else if (id.includes("idbranch")) {
                        oEvent.getSource().setValueState("None");
                    } else if (id.includes("iddetails")) {
                        oEvent.getSource().setValueState("None");
                    }
                }
            },

            numberFormatter: function (val) {

                var oFormatOptions = {
                    minFractionDigits: 2,
                    maxFractionDigits: 2
                };


                var oFloatFormat = NumberFormat.getInstance(oFormatOptions);

                return oFloatFormat.format(val);
            },

            onPressPrevious: function (oEvent) {
                var obj = oEvent.getSource().oPropagatedProperties.oModels.oGlobalModel.oData;
                var CaseId = obj.CaseId;
                // that.getView().getModel("oGlobalModel").setProperty("/CaseId", CaseId);
                // that.getOwnerComponent().getRouter().navTo("cifView");
                that.getView().getModel("oGlobalModel").setProperty("/CaseId", CaseId);
                if (obj.CaseId !== "") {
                    var index = obj.CaseId.indexOf("/");
                    var caseidVal = obj.CaseId.slice(0, index) + "-" + obj.CaseId.slice(index + 1);
                }
                else {
                    var caseidVal = "";
                }
                that.getOwnerComponent().getRouter().navTo("cifView", {
                    CaseId: caseidVal
                });
            },

            onPressNext: function (oEvent) {
                // var obj = oEvent.getSource().oPropagatedProperties.oModels.oGlobalModel.oData;
                // // thatV.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                // if (obj.CaseId !== "") {
                //     var index = obj.CaseId.indexOf("/");
                //     var caseidVal = obj.CaseId.slice(0, index) + "-" + obj.CaseId.slice(index + 1);
                // }
                // else {
                //     var caseidVal = "";
                // }

                // //fomratting uprn 
                // if (obj.Uprn !== "") {
                //     var uprnV = obj.Uprn.split("/")[0] + "-" + obj.Uprn.split("/")[1] + "-" + obj.Uprn.split("/")[2] + "-" + obj.Uprn.split("/")[3] + "-" + obj.Uprn.split("/")[4] + "-" + obj.Uprn.split("/")[5] + "-" + obj.Uprn.split("/")[6];

                // } else {
                //     var uprnV = "";
                // }
                that.getOwnerComponent().getRouter().navTo("eifOverview");
                //     CaseId: caseidVal,
                //     QueueRefNo: obj.QueueRefNo,
                //     Uprn: uprnV,
                //     Pfid: obj.Pfid,
                //     AdminRefNo: obj.AdminRefNo,
                //     newform: 'n'
                // });
            }

            // onAttachmentPress: function () {
            //     debugger;
            // }
        });
    });
