sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zadminauthapar/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "sap/ui/core/util/Export",
    "sap/ui/core/util/ExportTypeCSV"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, Fragment, MessageBox, Export, ExportTypeCSV) {
        "use strict";

        var that, oViewModel, oAppraisalYearMDL, oOfficersAuthorityMappingMDL, oAwardStaffAuthorityMappingMDL, oAuthorityListMDL, oBackEndModel, iPernr, oHeaderMDL, FYStartDate, FYEndDate, iTableRowIndex, iAppraiseePF, sMsg, bSubmitAllow, bItems, bCheckBox, CurrentTab;

        return BaseController.extend("zadminauthapar.controller.AuthorityMapping", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('AuthorityMapping').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: async function () {
                that = this;

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                iPernr = fnGetuser.substring(2, 7);
                // var url = window.location.href.split('#')[0];
                // if ((sap.ui.Device.system.phone) || (sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                //     sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                //         title: "Error",
                //     });
                //     this.getView().byId("idExcel").setVisible(false);
                //     this.getView().byId("idBtnSave").setVisible(false);
                //     this.getView().byId("idBtnSubmit").setVisible(false);
                //     return;
                // }
                 //iPernr = 15440;
                // iPernr = 37575;

                oHeaderMDL = new JSONModel([]);
                that.getView().setModel(oHeaderMDL, "HeaderMDL");

                oAppraisalYearMDL = new JSONModel([]);
                that.getView().setModel(oAppraisalYearMDL, "AppraisalYearMDL");

                oViewModel = new JSONModel({
                    busyPage: false,
                    AuthorityMappingBusy: false,
                    BusyAuthorityList: false,
                    AwardStaffAuthorityMappingBusy: false,
                    delayPage: 0,
                    AuthorityMappingBusyDelay: 0,
                    BusyDelayAuthorityList: 0
                });
                that.getView().setModel(oViewModel, "ViewModel");

                oOfficersAuthorityMappingMDL = new JSONModel([]);
                that.getView().setModel(oOfficersAuthorityMappingMDL, "OfficersAuthorityMappingMDL");

                oAwardStaffAuthorityMappingMDL = new JSONModel([]);
                that.getView().setModel(oAwardStaffAuthorityMappingMDL, "AwardStaffAuthorityMappingMDL");

                oAuthorityListMDL = new JSONModel([]);
                that.getView().setModel(oAuthorityListMDL, "AuthorityListMDL");

                that.getView().byId("idAppraiseePf").setFilterType("sap.ui.model.type.Integer");
                that.getView().byId("idReportingPf").setFilterType("sap.ui.model.type.Integer");
                that.getView().byId("idReviewingPf").setFilterType("sap.ui.model.type.Integer");
                that.getView().byId("idAcceptingPf").setFilterType("sap.ui.model.type.Integer");

                that.getView().byId("idAppraiseePf2").setFilterType("sap.ui.model.type.Integer");
                that.getView().byId("idRatingPf").setFilterType("sap.ui.model.type.Integer");

                oBackEndModel = that.getOwnerComponent().getModel();

                // FYStartDate = new Date();
                // FYEndDate = new Date();

                // if (FYStartDate.getMonth() === 0 || FYEndDate.getMonth() === 1 || FYEndDate.getMonth() === 2) {
                //     FYStartDate.setFullYear(FYStartDate.getFullYear() - 1);
                // } else {
                //     FYEndDate.setFullYear(FYEndDate.getFullYear() + 1);
                // }

                // FYStartDate.setMonth(3);
                // FYStartDate.setDate(1);

                // FYEndDate.setMonth(2);
                // FYEndDate.setDate(31);

                await that.fnGetAppraisalYear();
                await that.fnGetHeader(iPernr, FYStartDate, FYEndDate);

                // await that.fnGetAuthorityMapping(FYStartDate, FYEndDate, "AWARDSTAFF");
                await that.fnGetAuthorityMapping(FYStartDate, FYEndDate, "OFFICER");

            },

            fnGetAppraisalYear: async function () {
                try {
                    oViewModel.setProperty("/busyPage", true);
                    var afilters = [];
                    afilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "FY_SELECTION_LIST"));
                    await new Promise((resolve, reject) => {
                        oBackEndModel.read("/ValueHelpSet()", {
                            filters: afilters,
                            success: function (oData, response) {
                                oAppraisalYearMDL.setData(oData.results);
                                var CurrentYear = oData.results.filter(function (row) {
                                    if (row.Flag1 == true) {
                                        return row;
                                    }
                                });
                                oAppraisalYearMDL.setProperty("/AppYear", CurrentYear[0].Key);
                                FYStartDate = CurrentYear[0].Date1;
                                FYEndDate = CurrentYear[0].Date2;
                                oViewModel.setProperty("/busyPage", false);
                                return resolve(oData);
                            },
                            error: function (error, response) {
                                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                                oViewModel.setProperty("/busyPage", false);
                                return reject(error);
                            }
                        })
                    });
                } catch (error) {
                    oViewModel.setProperty("/busyPage", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },


            //Event triggered on pressing QuickView
            handleSelectDialogPress: function (oEvent) {
                var oBtn = oEvent.getSource();
                if (!that.quickView) {
                    that.quickView = sap.ui.xmlfragment("QuickView",
                        "zadminauthapar.fragment.QuickView", that);
                    that.getView().addDependent(that.quickView);
                }
                that.quickView.openBy(oBtn);
            },

            //Get call based on selected year
            handlePressYear: async function (oEvent) {
                var FiscalYear = oEvent.oSource.mProperties.text;
                that.getView().getModel("AppraisalYearMDL").setProperty("/AppYear", FiscalYear);
                var Path = oEvent.oSource.oBindingContexts.AppraisalYearMDL.sPath.split("/")[1];
                FYStartDate = oAppraisalYearMDL.oData[Path].Date1;
                FYEndDate = oAppraisalYearMDL.oData[Path].Date2;
                await that.fnGetHeader(iPernr, FYStartDate, FYEndDate);

                var sActiveTab = that.getView().byId("idObjectPageLayout").getSelectedSection();
                sActiveTab = sActiveTab.split("--")[sActiveTab.split("--").length - 1];

                if (sActiveTab == "officer") {
                    await that.fnGetAuthorityMapping(FYStartDate, FYEndDate, "OFFICER");
                }
                if (sActiveTab == "awardStaff") {
                    await that.fnGetAuthorityMapping(FYStartDate, FYEndDate, "AWARDSTAFF");
                }
                that.quickView.close();
            },

            fnGetHeader: async function (iPernr, FYStartDate, FYEndDate) {
                try {
                    oViewModel.setProperty("/busyPage", true);
                    await new Promise((resolve, reject) => {
                        var sHeaderCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + FYStartDate.toJSON().slice(0, FYStartDate.toJSON().indexOf(".")) + "',FiscalYearEndda=datetime'" + FYEndDate.toJSON().slice(0, FYEndDate.toJSON().indexOf(".")) + "'");
                        oBackEndModel.read("/EmployeeInfoSet(" + sHeaderCall + ")", {
                            success: function (oData, response) {
                                oHeaderMDL.setData(oData);
                                that.getView().byId("")
                                oViewModel.setProperty("/busyPage", false);
                                return resolve(oData);

                            },
                            error: function (error, response) {
                                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                                oViewModel.setProperty("/busyPage", false);
                                return reject(error);
                            }
                        })
                    });
                }
                catch (error) {
                    oViewModel.setProperty("/busyPage", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            onChangeSection: function (oEvent) {
                var oTabTitle = oEvent.getParameters().section.getProperty("title");
                if (oTabTitle == "Officers Authority Mapping") {
                    that.fnGetAuthorityMapping(FYStartDate, FYEndDate, "OFFICER");
                    // CurrentTab = "OFFICER";
                }
                if (oTabTitle == "Award Staff Authority Mapping") {
                    that.fnGetAuthorityMapping(FYStartDate, FYEndDate, "AWARDSTAFF");
                    // CurrentTab = "AWARDSTAFF";
                }
            },

            fnGetAuthorityMapping: async function (StartDate, EndDate, ScreenType) {
                CurrentTab = ScreenType;
                try {
                    if (ScreenType == "AWARDSTAFF") {
                        oViewModel.setProperty("/AwardStaffAuthorityMappingBusy", true);
                    } else if (ScreenType == "OFFICER") {
                        oViewModel.setProperty("/AuthorityMappingBusy", true);
                    }
                    var afilters = [];
                    afilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, StartDate));
                    afilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, EndDate));
                    afilters.push(new sap.ui.model.Filter("ScreenType", sap.ui.model.FilterOperator.EQ, ScreenType));
                    await new Promise((resolve, reject) => {
                        oBackEndModel.read("/AuthorityAssignmentSet()", {
                            filters: afilters,
                            success: function (oData, response) {
                                if (ScreenType == "OFFICER") {
                                    oOfficersAuthorityMappingMDL.setData(oData.results);
                                    oOfficersAuthorityMappingMDL.oData = oOfficersAuthorityMappingMDL.oData.map(oRequestRow => {
                                        if (oRequestRow.Editable === false) {
                                            oRequestRow.RowHighlight = 'Success';
                                        }
                                        if (oRequestRow.RequestStatus === "01") {
                                            oRequestRow.Status = "Pending";
                                        }
                                        else if (oRequestRow.RequestStatus === "02") {
                                            oRequestRow.Status = "Saved";
                                        }
                                        else {
                                            oRequestRow.Status = "Submitted";
                                        }
                                        return oRequestRow;
                                    });
                                    // that.getView().byId("idAuthMapping").clearSelection();
                                    oOfficersAuthorityMappingMDL.refresh();
                                    oViewModel.setProperty("/AuthorityMappingBusy", false);
                                }
                                else if (ScreenType == "AWARDSTAFF") {
                                    oAwardStaffAuthorityMappingMDL.setData(oData.results);
                                    oAwardStaffAuthorityMappingMDL.oData = oAwardStaffAuthorityMappingMDL.oData.map(oRequestRow => {
                                        if (oRequestRow.Editable === false) {
                                            oRequestRow.RowHighlight = 'Success';
                                        }
                                        if (oRequestRow.RequestStatus === "01") {
                                            oRequestRow.Status = "Pending";
                                        }
                                        else if (oRequestRow.RequestStatus === "02") {
                                            oRequestRow.Status = "Saved";
                                        }
                                        else {
                                            oRequestRow.Status = "Submitted";
                                        }
                                        return oRequestRow;
                                    });
                                    // that.getView().byId("idAuthMapping2").clearSelection();
                                    oAwardStaffAuthorityMappingMDL.refresh();
                                    oViewModel.setProperty("/AwardStaffAuthorityMappingBusy", false);
                                }
                                return resolve(oData);
                            },
                            error: function (error, response) {
                                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                                if (ScreenType == "AWARDSTAFF") {
                                    oViewModel.setProperty("/AwardStaffAuthorityMappingBusy", false);
                                } else if (ScreenType == "OFFICER") {
                                    oViewModel.setProperty("/AuthorityMappingBusy", false);
                                }
                                return reject(error);
                            }
                        })
                    });
                }
                catch (error) {
                    if (ScreenType == "AWARDSTAFF") {
                        oViewModel.setProperty("/AwardStaffAuthorityMappingBusy", false);
                    } else if (ScreenType == "OFFICER") {
                        oViewModel.setProperty("/AuthorityMappingBusy", false);
                    }
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            onpressOfficerExport: function () {
                var oModel = that.getView().getModel("OfficersAuthorityMappingMDL");
                var oExport = new Export({
                    exportType: new ExportTypeCSV({
                        fileExtension: "csv",
                        separatorChar: ",",
                        charset: "utf-8"
                    }),
                    models: oModel,
                    rows: {
                        path: "/"
                    },
                    // column definitions with column name and binding info for the content
                    columns: [
                        {
                            name: "Request Status",
                            template: {
                                content: "{Status}"
                            }
                        },
                        {
                            name: "Appraisee PF No",
                            template: {
                                content: "{Pernr}"
                            }
                        }, {
                            name: "Appraisee Name",
                            template: {
                                content: "{Name}"
                            }
                        }, {
                            name: "Appraisee Zone",
                            template: {
                                content: "{ZoneText}"
                            }
                        },
                        {
                            name: "Appraisee Branch Code",
                            template: {
                                content: "{Branch}"
                            }
                        },
                        {
                            name: "Appraisee Branch",
                            template: {
                                content: "{BranchText}"
                            }
                        },
                        {
                            name: "Appraisee Cadre Code",
                            template: {
                                content: "{CadreCode}"
                            }
                        },
                        {
                            name: "Appraisee Cadre",
                            template: {
                                content: "{CadreDesignation}"
                            }
                        },
                        {
                            name: "Appraisee Grade/Scale",
                            template: {
                                content: "{SubGroupText}"
                            }
                        },
                        {
                            name: "Appraisee Position",
                            template: {
                                content: "{PositionText}"
                            }
                        },
                        {
                            name: "Reporting Authority PF No.",
                            template: {
                                content: "{ReportingPernr}"
                            }
                        },
                        {
                            name: "Reporting Authority Name",
                            template: {
                                content: "{ReportingName}"
                            }
                        },
                        {
                            name: "Reviewing Authority PF No.",
                            template: {
                                content: "{ReviewingPernr}"
                            }
                        },
                        {
                            name: "Reviewing Authority Name",
                            template: {
                                content: "{ReviewingName}"
                            }
                        },
                        {
                            name: "Accepting Authority PF No.",
                            template: {
                                content: "{AcceptingPernr}"
                            }
                        },
                        {
                            name: "Accepting Authority Name",
                            template: {
                                content: "{AcceptingName}"
                            }
                        }]
                });

                console.log(oExport);
                oExport.saveFile("Authority Mapping - Officers").catch(function (oError) {
                    MessageBox.error("Error when downloading data. ..." + oError);
                }).then(function () {
                    oExport.destroy();
                });
            },

            onpressAwardStaffExport: function () {
                var oModel = that.getView().getModel("AwardStaffAuthorityMappingMDL");
                var oExport = new Export({
                    exportType: new ExportTypeCSV({
                        fileExtension: "csv",
                        separatorChar: ",",
                        charset: "utf-8"
                    }),
                    models: oModel,
                    rows: {
                        path: "/"
                    },
                    // column definitions with column name and binding info for the content
                    columns: [
                        {
                            name: "Request Status",
                            template: {
                                content: "{Status}"
                            }
                        },
                        {
                            name: "Appraisee PF No",
                            template: {
                                content: "{Pernr}"
                            }
                        }, {
                            name: "Appraisee Name",
                            template: {
                                content: "{Name}"
                            }
                        }, {
                            name: "Appraisee Zone",
                            template: {
                                content: "{ZoneText}"
                            }
                        },
                        {
                            name: "Appraisee Branch Code",
                            template: {
                                content: "{Branch}"
                            }
                        },
                        {
                            name: "Appraisee Branch",
                            template: {
                                content: "{BranchText}"
                            }
                        },
                        {
                            name: "Appraisee Cadre Code",
                            template: {
                                content: "{CadreCode}"
                            }
                        },
                        {
                            name: "Appraisee Cadre",
                            template: {
                                content: "{CadreDesignation}"
                            }
                        },
                        {
                            name: "Appraisee Grade/Scale",
                            template: {
                                content: "{SubGroupText}"
                            }
                        },
                        {
                            name: "Appraisee Position",
                            template: {
                                content: "{PositionText}"
                            }
                        },
                        {
                            name: "Rating Authority PF No.",
                            template: {
                                content: "{RatingPernr}"
                            }
                        },
                        {
                            name: "Rating Authority Name",
                            template: {
                                content: "{RatingName}"
                            }
                        }]
                });

                console.log(oExport);
                oExport.saveFile("Authority Mapping - Award Staff").catch(function (oError) {
                    MessageBox.error("Error when downloading data. ..." + oError);
                }).then(function () {
                    oExport.destroy();
                });
            },

            // unused function
            fntablesetting: function () {
                that.getView().byId("idAuthMapping").getRows().forEach(function (r) {
                    var obj = r.getBindingContext("OfficersAuthorityMappingMDL").oModel.oData[0].Editable;
                    // var enabled = parseInt(obj.Weight, 10) > 40;
                    var cb = r.$().find('.sapMCb');
                    var oCb = sap.ui.getCore().byId(cb.attr('id'));
                    oCb.setEnabled(obj);
                });
            },

            onPressValueHelp: function (oEvent) {
                if (!that.ValueHelpDialog) {
                    that.ValueHelpDialog = sap.ui.xmlfragment("ValueHelpDialog",
                        "zadminauthapar.fragment.ValueHelpDialogFilterbarWithSuggestions", that);
                    that.getView().addDependent(that.ValueHelpDialog);
                }
                that.ValueHelpDialog.open();

                // iTableRowIndex = Number(oEvent.getSource().oParent.sId.charAt(oEvent.getSource().oParent.sId.length - 1));

                if (CurrentTab == "OFFICER") {
                    iTableRowIndex = oEvent.getSource().oPropagatedProperties.oBindingContexts.OfficersAuthorityMappingMDL.sPath.split("/")[1];
                    iAppraiseePF = oOfficersAuthorityMappingMDL.oData[iTableRowIndex].Pernr;
                    oViewModel.setProperty("/CurrentAuthority", oEvent.getSource().mBindingInfos.value.parts[0].path);  // to know login authority type - reporting/reviewing/accepting
                    that.fnGetPernrF4Help(iAppraiseePF, "");
                }
                else if (CurrentTab == "AWARDSTAFF") {
                    iTableRowIndex = oEvent.getSource().oPropagatedProperties.oBindingContexts.AwardStaffAuthorityMappingMDL.sPath.split("/")[1];
                    iAppraiseePF = oAwardStaffAuthorityMappingMDL.oData[iTableRowIndex].Pernr;
                    oViewModel.setProperty("/CurrentAuthority", oEvent.getSource().mBindingInfos.value.parts[0].path);  // to know login authority type - reporting/reviewing/accepting
                    that.fnGetPernrF4Help(iAppraiseePF, "");
                }

            },

            fnGetPernrF4Help: async function (iPF, sSearch) {
                try {
                    oViewModel.setProperty("/BusyAuthorityList", true);
                    // await new Promise((resolve, reject) => {
                    //     oBackEndModel.callFunction("/PersonnelNumber", {
                    //         urlParameters: {
                    //             Pernr: iPF,
                    //             FisicalYearEndda: FYEndDate,
                    //             FisicalYearBegda: FYStartDate,
                    //             Search: sSearch
                    //         },
                    //         success: function (oData, response) {
                    //             oAuthorityListMDL.setData(oData.results);
                    //             oViewModel.setProperty("/BusyAuthorityList", false);
                    //             return resolve(oData);
                    //         },
                    //         error: function (error, response) {
                    //             sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                    //             oViewModel.setProperty("/BusyAuthorityList", false);
                    //             oViewModel.setProperty("/busyPage", false);
                    //             return reject(error);
                    //         }
                    //     })
                    // });
                    var oParameters = {
                        urlParameters: {
                            Pernr: iPF,
                            FisicalYearEndda: FYEndDate,
                            FisicalYearBegda: FYStartDate,
                            Search: sSearch
                        },
                    };
                    var sHTTPMethod = 'callFunction';
                    var sUrl = "/PersonnelNumber";
                    let oAuthorityListResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);
                    oAuthorityListMDL.setData(oAuthorityListResponse.data.results);
                    oViewModel.setProperty("/BusyAuthorityList", false);

                } catch (error) {
                    oViewModel.setProperty("/BusyAuthorityList", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            onDialogClose: function () {
                that.ValueHelpDialog.destroy();
                that.ValueHelpDialog = null;
            },

            onPressPernr: function (oEvent) {
                if (oViewModel.oData.CurrentAuthority == "ReportingPernr") {
                    oOfficersAuthorityMappingMDL.oData[iTableRowIndex].ReportingPernr = Number(oEvent.getSource().getBindingContext("AuthorityListMDL").getProperty("Key"));
                    oOfficersAuthorityMappingMDL.oData[iTableRowIndex].ReportingName = oEvent.getSource().getBindingContext("AuthorityListMDL").getProperty("Value");
                    oOfficersAuthorityMappingMDL.oData[iTableRowIndex].ReportingValueState = "None";
                    // that.getView().byId("idAuthMapping").getRows()[iTableRowIndex].getCells()[6].setValueState("None");
                }
                else if (oViewModel.oData.CurrentAuthority == "ReviewingPernr") {
                    oOfficersAuthorityMappingMDL.oData[iTableRowIndex].ReviewingPernr = Number(oEvent.getSource().getBindingContext("AuthorityListMDL").getProperty("Key"));
                    oOfficersAuthorityMappingMDL.oData[iTableRowIndex].ReviewingName = oEvent.getSource().getBindingContext("AuthorityListMDL").getProperty("Value");
                    oOfficersAuthorityMappingMDL.oData[iTableRowIndex].ReviewingValueState = "None";
                }
                else if (oViewModel.oData.CurrentAuthority == "AcceptingPernr") {
                    oOfficersAuthorityMappingMDL.oData[iTableRowIndex].AcceptingPernr = Number(oEvent.getSource().getBindingContext("AuthorityListMDL").getProperty("Key"));
                    oOfficersAuthorityMappingMDL.oData[iTableRowIndex].AcceptingName = oEvent.getSource().getBindingContext("AuthorityListMDL").getProperty("Value");
                    oOfficersAuthorityMappingMDL.oData[iTableRowIndex].AcceptingValueState = "None";
                }
                else if (oViewModel.oData.CurrentAuthority == "RatingPernr") {
                    oAwardStaffAuthorityMappingMDL.oData[iTableRowIndex].RatingPernr = Number(oEvent.getSource().getBindingContext("AuthorityListMDL").getProperty("Key"));
                    oAwardStaffAuthorityMappingMDL.oData[iTableRowIndex].RatingName = oEvent.getSource().getBindingContext("AuthorityListMDL").getProperty("Value");
                    oAwardStaffAuthorityMappingMDL.oData[iTableRowIndex].RatingValueState = "None";
                }
                oOfficersAuthorityMappingMDL.refresh();
                oAwardStaffAuthorityMappingMDL.refresh();
                that.ValueHelpDialog.destroy();
                that.ValueHelpDialog = null;
            },

            onSearch: function (oEvent) {
                var sSearchValue = oEvent.mParameters.query;
                that.fnGetPernrF4Help(iAppraiseePF, sSearchValue);
            },

            onChangeReportingAuthPF: async function (oEvent) {
                oViewModel.setProperty("/AuthorityMappingBusy", true);
                // iTableRowIndex = Number(oEvent.getSource().oParent.sId.charAt(oEvent.getSource().oParent.sId.length - 1));
                iTableRowIndex = oEvent.getSource().oPropagatedProperties.oBindingContexts.OfficersAuthorityMappingMDL.sPath.split("/")[1];
                iAppraiseePF = oOfficersAuthorityMappingMDL.oData[iTableRowIndex].Pernr;
                var sEnteredPernr = oEvent.mParameters.value;
                // var iCell = 6;
                await that.fnFindPernr(sEnteredPernr, iAppraiseePF, iTableRowIndex, "ReportingPernr");
                oViewModel.setProperty("/AuthorityMappingBusy", false);
            },

            onChangeReviewingAuthPF: async function (oEvent) {
                oViewModel.setProperty("/AuthorityMappingBusy", true);
                // iTableRowIndex = Number(oEvent.getSource().oParent.sId.charAt(oEvent.getSource().oParent.sId.length - 1));
                iTableRowIndex = oEvent.getSource().oPropagatedProperties.oBindingContexts.OfficersAuthorityMappingMDL.sPath.split("/")[1];
                iAppraiseePF = oOfficersAuthorityMappingMDL.oData[iTableRowIndex].Pernr;
                var sEnteredPernr = oEvent.mParameters.value;
                // var iCell = 8;
                await that.fnFindPernr(sEnteredPernr, iAppraiseePF, iTableRowIndex, "ReviewingPernr");
                oViewModel.setProperty("/AuthorityMappingBusy", false);
            },

            onChangeAcceptingAuthPF: async function (oEvent) {
                oViewModel.setProperty("/AuthorityMappingBusy", true);
                // iTableRowIndex = Number(oEvent.getSource().oParent.sId.charAt(oEvent.getSource().oParent.sId.length - 1));
                iTableRowIndex = oEvent.getSource().oPropagatedProperties.oBindingContexts.OfficersAuthorityMappingMDL.sPath.split("/")[1];
                iAppraiseePF = oOfficersAuthorityMappingMDL.oData[iTableRowIndex].Pernr;
                var sEnteredPernr = oEvent.mParameters.value;
                // var iCell = 10;
                await that.fnFindPernr(sEnteredPernr, iAppraiseePF, iTableRowIndex, "AcceptingPernr");
                oViewModel.setProperty("/AuthorityMappingBusy", false);
            },

            onChangeRatingAuthPF: async function (oEvent) {
                oViewModel.setProperty("/AuthorityMappingBusy", true);
                // iTableRowIndex = Number(oEvent.getSource().oParent.sId.charAt(oEvent.getSource().oParent.sId.length - 1));
                iTableRowIndex = oEvent.getSource().oPropagatedProperties.oBindingContexts.AwardStaffAuthorityMappingMDL.sPath.split("/")[1];
                iAppraiseePF = oAwardStaffAuthorityMappingMDL.oData[iTableRowIndex].Pernr;
                var sEnteredPernr = oEvent.mParameters.value;
                await that.fnFindPernr(sEnteredPernr, iAppraiseePF, iTableRowIndex, "RatingPernr");
                oViewModel.setProperty("/AuthorityMappingBusy", false);
            },

            fnFindPernr: async function (sAuthPernr, iAppPF, iRowIndex, AuthorityType) {
                await that.fnGetPernrF4Help(iAppPF, "");
                var aPFList = oAuthorityListMDL.oData.filter(oAuthorityListItem => {
                    if (oAuthorityListItem.Key == sAuthPernr) {
                        return oAuthorityListItem;
                    }
                });

                if (aPFList.length == 0) {
                    // that.getView().byId("idAuthMapping").getRows()[iRowIndex].getCells()[iCellIndex].setValueState("Error");
                    if (AuthorityType == "ReportingPernr") {
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReportingValueState = "Error";
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReportingPernr = 0;
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReportingName = "";
                    }
                    else if (AuthorityType == "ReviewingPernr") {
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReviewingValueState = "Error";
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReviewingPernr = 0;
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReviewingName = "";
                    }
                    else if (AuthorityType == "AcceptingPernr") {
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].AcceptingValueState = "Error";
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].AcceptingPernr = 0;
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].AcceptingName = "";
                    }
                    else if (AuthorityType == "RatingPernr") {
                        oAwardStaffAuthorityMappingMDL.oData[iRowIndex].RatingValueState = "Error";
                        oAwardStaffAuthorityMappingMDL.oData[iRowIndex].RatingPernr = 0;
                        oAwardStaffAuthorityMappingMDL.oData[iRowIndex].RatingName = "";
                    }
                    bSubmitAllow = false;
                } else {
                    if (AuthorityType == "ReportingPernr") {
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReportingValueState = "None";
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReportingPernr = Number(aPFList[0].Key);
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReportingName = aPFList[0].Value;
                    }
                    else if (AuthorityType == "ReviewingPernr") {
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReviewingValueState = "None";
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReviewingPernr = Number(aPFList[0].Key);
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].ReviewingName = aPFList[0].Value;
                    }
                    else if (AuthorityType == "AcceptingPernr") {
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].AcceptingValueState = "None";
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].AcceptingPernr = Number(aPFList[0].Key);
                        oOfficersAuthorityMappingMDL.oData[iRowIndex].AcceptingName = aPFList[0].Value;
                    }
                    else if (AuthorityType == "RatingPernr") {
                        oAwardStaffAuthorityMappingMDL.oData[iRowIndex].RatingValueState = "None";
                        oAwardStaffAuthorityMappingMDL.oData[iRowIndex].RatingPernr = Number(aPFList[0].Key);
                        oAwardStaffAuthorityMappingMDL.oData[iRowIndex].RatingName = aPFList[0].Value;
                    }
                    // that.getView().byId("idAuthMapping").getRows()[iRowIndex].getCells()[iCellIndex].setValueState("None");
                }
                oOfficersAuthorityMappingMDL.refresh();
                oAwardStaffAuthorityMappingMDL.refresh();
            },

            onValidate: async function () {
                bSubmitAllow = true;

                var aOfficersItemData = that.getView().getModel("OfficersAuthorityMappingMDL").getData();
                var aOfficersViewIndices = that.getView().byId("idAuthMapping").getSelectedIndices();
                var aOfficersFilteredIndices = that.getView().byId("idAuthMapping").getBinding('rows').aIndices;
                var aOfficersSelectedIndices = [];

                for (var i = 0; i < aOfficersViewIndices.length; i++) {
                    aOfficersSelectedIndices.push(aOfficersFilteredIndices[aOfficersViewIndices[i]]);
                }

                if (aOfficersSelectedIndices.length > 0) {
                    for (var i = 0; i < aOfficersSelectedIndices.length; i++) {
                        await that.fnFindPernr(aOfficersItemData[aOfficersSelectedIndices[i]].ReportingPernr, aOfficersItemData[aOfficersSelectedIndices[i]].Pernr, aOfficersSelectedIndices[i], 6);
                        await that.fnFindPernr(aOfficersItemData[aOfficersSelectedIndices[i]].ReviewingPernr, aOfficersItemData[aOfficersSelectedIndices[i]].Pernr, aOfficersSelectedIndices[i], 8);
                        await that.fnFindPernr(aOfficersItemData[aOfficersSelectedIndices[i]].AcceptingPernr, aOfficersItemData[aOfficersSelectedIndices[i]].Pernr, aOfficersSelectedIndices[i], 10);
                    }
                }

                var aAwardStaffItemData = that.getView().getModel("AwardStaffAuthorityMappingMDL").getData();
                var aAwardStaffViewIndices = that.getView().byId("idAuthMapping2").getSelectedIndices();
                var aAwardStaffFilteredIndices = that.getView().byId("idAuthMapping2").getBinding('rows').aIndices;
                var aAwardStaffSelectedIndices = [];

                for (var i = 0; i < aAwardStaffViewIndices.length; i++) {
                    aAwardStaffSelectedIndices.push(aAwardStaffFilteredIndices[aAwardStaffViewIndices[i]]);
                }

                if (aAwardStaffSelectedIndices.length > 0) {
                    for (var i = 0; i < aAwardStaffSelectedIndices.length; i++) {
                        await that.fnFindPernr(aAwardStaffItemData[aAwardStaffSelectedIndices[i]].ReportingPernr, aAwardStaffItemData[aAwardStaffSelectedIndices[i]].Pernr, aAwardStaffSelectedIndices[i], 6);
                        await that.fnFindPernr(aAwardStaffItemData[aAwardStaffSelectedIndices[i]].ReviewingPernr, aAwardStaffItemData[aAwardStaffSelectedIndices[i]].Pernr, aAwardStaffSelectedIndices[i], 8);
                        await that.fnFindPernr(aAwardStaffItemData[aAwardStaffSelectedIndices[i]].AcceptingPernr, aAwardStaffItemData[aAwardStaffSelectedIndices[i]].Pernr, aAwardStaffSelectedIndices[i], 10);
                    }
                }

                if (aOfficersSelectedIndices.length == 0 && aAwardStaffSelectedIndices.length == 0) {
                    sap.m.MessageBox.error("Please select atleast one item from Officers Authoirty Mapping or AwardStaff Authority Mapping to Save/Submit!");
                    bItems = false;
                }
                else {
                    bItems = true;
                }

                var aCheckBox = that.getView().byId("idDeclare").getSelected();
                if (aCheckBox == false) {
                    sap.m.MessageBox.error("Please select the declaration to Save/Submit!");
                    bCheckBox = false;
                }
                else {
                    bCheckBox = true;
                }

                if (bSubmitAllow == false || bItems == false || bCheckBox == false) {
                    if (bSubmitAllow == false) {
                        sap.m.MessageBox.error("Please enter all the Authority PF No(s) for the selected line item(s) before Save/Submit!");
                    }
                    oViewModel.setProperty("/busyPage", false);
                    return false;
                }
                else {
                    return true;
                }
            },

            onPressSubmit: async function (oEvent) {
                try {
                    var oAction = oEvent.oSource.mProperties.text;
                    oViewModel.setProperty("/busyPage", true);
                    // var bSubmitFlag = await that.onValidate();
                    // if (bSubmitFlag) {
                    var oPayload = {};
                    oPayload.FiscalYearBegda = FYStartDate;
                    oPayload.FiscalYearEndda = FYEndDate;
                    oPayload.AppraiseeAuthorityAssignment = [];

                    var aCheckBox = that.getView().byId("idDeclare").getSelected();
                    if (aCheckBox == false) {
                        sap.m.MessageBox.error("Please select the declaration to Save/Submit!");
                        oViewModel.setProperty("/busyPage", false);
                        return;
                    }

                    var aOfficersItemData = that.getView().getModel("OfficersAuthorityMappingMDL").getData();
                    var aOfficersViewIndices = that.getView().byId("idAuthMapping").getSelectedIndices();
                    var aOfficersFilteredIndices = that.getView().byId("idAuthMapping").getBinding('rows').aIndices;
                    var aOfficersSelectedIndices = [];
                    for (var i = 0; i < aOfficersViewIndices.length; i++) {
                        aOfficersSelectedIndices.push(aOfficersFilteredIndices[aOfficersViewIndices[i]]);
                    }

                    var aAwardStaffItemData = that.getView().getModel("AwardStaffAuthorityMappingMDL").getData();
                    var aAwardStaffViewIndices = that.getView().byId("idAuthMapping2").getSelectedIndices();
                    var aAwardStaffFilteredIndices = that.getView().byId("idAuthMapping2").getBinding('rows').aIndices;
                    var aAwardStaffSelectedIndices = [];

                    for (var i = 0; i < aAwardStaffViewIndices.length; i++) {
                        aAwardStaffSelectedIndices.push(aAwardStaffFilteredIndices[aAwardStaffViewIndices[i]]);
                    }

                    if (aOfficersSelectedIndices.length == 0 && aAwardStaffSelectedIndices.length == 0) {
                        sap.m.MessageBox.error("Please select atleast one item from Officers Authoirty Mapping or AwardStaff Authority Mapping to Save/Submit!");
                        oViewModel.setProperty("/busyPage", false);
                        return;
                    }

                    if (aOfficersSelectedIndices.length > 0) {
                        //logic for selected items from officers table
                        for (var i = 0; i < aOfficersSelectedIndices.length; i++) {
                            if (aOfficersItemData[aOfficersSelectedIndices[i]].Editable == true) {
                                if (aOfficersItemData[aOfficersSelectedIndices[i]].ReportingValueState == "Error" || aOfficersItemData[aOfficersSelectedIndices[i]].ReviewingValueState == "Error"
                                    || aOfficersItemData[aOfficersSelectedIndices[i]].AcceptingValueState == "Error" || aOfficersItemData[aOfficersSelectedIndices[i]].ReportingPernr == 0 || aOfficersItemData[aOfficersSelectedIndices[i]].ReviewingPernr == 0 || aOfficersItemData[aOfficersSelectedIndices[i]].AcceptingPernr == 0) {
                                    sap.m.MessageBox.error("Please enter all the Correct Authority PF No(s) for the selected line item(s) before Save/Submit!");
                                    oViewModel.setProperty("/busyPage", false);
                                    return;
                                }
                                else {
                                    delete aOfficersItemData[aOfficersSelectedIndices[i]].ReportingValueState;
                                    delete aOfficersItemData[aOfficersSelectedIndices[i]].ReviewingValueState;
                                    delete aOfficersItemData[aOfficersSelectedIndices[i]].AcceptingValueState;
                                    delete aOfficersItemData[aOfficersSelectedIndices[i]].RowHighlight;
                                    delete aOfficersItemData[aOfficersSelectedIndices[i]].Status;

                                    oPayload.AppraiseeAuthorityAssignment.push(aOfficersItemData[aOfficersSelectedIndices[i]]);
                                    if (oAction == "Save") {
                                        oPayload.AppraiseeAuthorityAssignment[i].RequestStatus = "02";
                                        sMsg = "Authority Mapping for the selection is verified and saved successfully!";
                                    }
                                    else {
                                        oPayload.AppraiseeAuthorityAssignment[i].RequestStatus = "03";
                                        sMsg = "Authority Mapping for the selection is verified and submitted successfully!";
                                    }
                                }
                            }
                        }
                    }

                    if (aAwardStaffSelectedIndices.length > 0) {
                        //logic for selected items from award staff table                            
                        for (var i = 0; i < aAwardStaffSelectedIndices.length; i++) {
                            if (aAwardStaffItemData[aAwardStaffSelectedIndices[i]].Editable == true) {
                                if (aAwardStaffItemData[aAwardStaffSelectedIndices[i]].RatingValueState == "Error" || aAwardStaffItemData[aAwardStaffSelectedIndices[i]].RatingPernr === 0) {
                                    sap.m.MessageBox.error("Please enter all the Correct Authority PF No(s) for the selected line item(s) before Save/Submit!");
                                    oViewModel.setProperty("/busyPage", false);
                                    return;
                                } else {
                                    delete aAwardStaffItemData[aAwardStaffSelectedIndices[i]].RatingValueState;
                                    delete aAwardStaffItemData[aAwardStaffSelectedIndices[i]].RowHighlight;
                                    delete aAwardStaffItemData[aAwardStaffSelectedIndices[i]].Status;

                                    oPayload.AppraiseeAuthorityAssignment.push(aAwardStaffItemData[aAwardStaffSelectedIndices[i]]);
                                    if (oAction == "Save") {
                                        oPayload.AppraiseeAuthorityAssignment[i].RequestStatus = "02";
                                        sMsg = "Authority Mapping for the selection is verified and saved successfully!";
                                    }
                                    else {
                                        oPayload.AppraiseeAuthorityAssignment[i].RequestStatus = "08";
                                        sMsg = "Authority Mapping for the selection is verified and submitted successfully!";
                                    }
                                }
                            }
                        }
                    }

                    await new Promise((resolve, reject) => {
                        let iSuccessCount = 0;
                        // for (var m = 0; m < oPayload.length; m++) {
                        oBackEndModel.setUseBatch(false);
                        // oBackEndModel.create("/AuthorityAssignmentSet", oPayload[m], {
                        oBackEndModel.create("/EmployeeInfoSet", oPayload, {
                            success: function (oData, response) {
                                oViewModel.setProperty("/busyPage", false);
                                // if (response.statusCode == "201" && ++iSuccessCount === oPayload.length) {
                                if (response.statusCode == "201") {
                                    sap.m.MessageBox.success(sMsg, {
                                        onClose: function () {
                                            oViewModel.setProperty("/AuthorityMappingBusy", true);
                                            if (CurrentTab == "OFFICER") {
                                                that.fnGetAuthorityMapping(FYStartDate, FYEndDate, "OFFICER");
                                            } else if (CurrentTab == "AWARDSTAFF") {
                                                that.fnGetAuthorityMapping(FYStartDate, FYEndDate, "AWARDSTAFF");
                                            }
                                            that.getView().byId("idDeclare").setSelected(false);
                                            that.getView().byId("idAuthMapping").clearSelection();
                                            that.getView().byId("idAuthMapping2").clearSelection();
                                        }
                                    });
                                }
                                return resolve(oData);
                            },
                            error: function (error, response) {
                                oViewModel.setProperty("/busyPage", false);
                                sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value, {
                                    onClose: function () {
                                        oViewModel.setProperty("/AuthorityMappingBusy", true);
                                    }
                                });
                                return reject(error);
                            }
                        })
                        // }
                    });
                    // }
                }
                catch (error) {
                    oViewModel.setProperty("/busyPage", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            }

        });
    });