sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";
        var HOTransferLocalMDL, PLocalHistoryMDL;
        var that;
        var oBackEndModel, Path;
        return Controller.extend("zextdeputappr.controller.View1", {
            onInit: function () {
                that = this;
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) ||                                         (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idAccept").setVisible(false);
                    this.getView().byId("idReject").setVisible(false);
                    this.getView().byId("idRelease").setVisible(false);
                    return;
                }
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        this.PfNo = fnGetuser.substring(2, 7);
                    }
                    else {
                        this.PfNo = "22924"

                    }
                }
                else {
                    this.PfNo = "22924";
                }


                var oModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oModel, "RotationModel");

                HOTransferLocalMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(HOTransferLocalMDL, "HOTransferLocalMDL");
                HOTransferLocalMDL.setSizeLimit("10000");

                PLocalHistoryMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(PLocalHistoryMDL, "PLocalHistoryMDL");
                PLocalHistoryMDL.setSizeLimit("10000");
                that.fnReadCall();


            },
            fnReadCall: function () {
                this.getOwnerComponent().getModel().read("/HeaderSet(Pernr='" + this.PfNo + "')", {
                    urlParameters: {
                        "$expand": "Deputation"
                    },

                    success: function (oData, response) {
                        if (oData.Deputation.results.length === 0) {
                            this.getView().byId("idAccept").setVisible(false);
                            this.getView().byId("idReject").setVisible(false);
                            this.getView().byId("idRelease").setVisible(false);
                        } else {
                            this.getView().byId("idAccept").setVisible(true);
                            this.getView().byId("idReject").setVisible(true);
                            this.getView().byId("idRelease").setVisible(true);
                        }
                        if (oData.Error !== "") {
                            sap.m.MessageBox.error(oData.Error);
                        }
                        else {
                            this.getView().getModel("RotationModel").setProperty("/", oData);
                            this.getView().getModel("RotationModel").refresh(true);
                            this.getView().getModel("HOTransferLocalMDL").setData(oData.Deputation.results);
                        }
                        if (oData.Flag === "X") {
                            this.getView().byId("idReject").setVisible(true);
                            this.getView().byId("idRelease").setVisible(true);
                            this.getView().byId("idAccept").setVisible(false);
                            this.getView().getModel("HOTransferLocalMDL").setProperty("/Edit", true);

                        } else {
                            this.getView().byId("idReject").setVisible(true);
                            this.getView().byId("idRelease").setVisible(false);
                            this.getView().byId("idAccept").setVisible(true);
                            this.getView().getModel("HOTransferLocalMDL").setProperty("/Edit", false);
                        }

                    }.bind(this),
                    error: function (error, response) {
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = JSON.parse(error.responseText).error.message.value;
                            }
                        }
                        sap.m.MessageBox.error(oMes);
                    }.bind(this)
                });
            },
            fnSubmit: function (oEvent) {
                debugger;
                if (this.getView().byId("idJobTable").getSelectedIndex() === -1) {
                    sap.m.MessageBox.error("Please Select Row to Approve Deputation.");
                } else {
                    var oHeadData = {}, aItemData = [];
                    oHeadData.Pernr = this.getView().getModel("RotationModel").getProperty("/Pernr");
                    oHeadData.Name = this.getView().getModel("RotationModel").getProperty("/Name");
                    oHeadData.CadreName = this.getView().getModel("RotationModel").getProperty("/CadreName");
                    oHeadData.BranchName = this.getView().getModel("RotationModel").getProperty("/BranchName");
                    oHeadData.ZoneName = this.getView().getModel("RotationModel").getProperty("/ZoneName");
                    oHeadData.ZoneText = this.getView().getModel("RotationModel").getProperty("/ZoneText");
                    oHeadData.CadreCode = this.getView().getModel("RotationModel").getProperty("/CadreCode");
                    oHeadData.CadreDesignation = this.getView().getModel("RotationModel").getProperty("/CadreDesignation");
                    oHeadData.Error = this.getView().getModel("RotationModel").getProperty("/Error");
                    oHeadData.Flag = this.getView().getModel("RotationModel").getProperty("/Flag");
                    //Item Data
                    var aItemDatalength = this.getView().byId("idJobTable").getModel('HOTransferLocalMDL').getData();

                    var aItemData = {
                        results: []
                    };
                    for (var i = 0; i < aItemDatalength.length; i++) {
                        if (aItemDatalength[i].DepStDate !== null || aItemDatalength[i].DepEndDate !== null) {
                            var deptStartDate = new Date(aItemDatalength[i].DepStDate);
                            var deptEndDate = new Date(aItemDatalength[i].DepEndDate);
                        } else {
                            var deptStartDate = aItemDatalength[i].DepStDate;
                            var deptEndDate = aItemDatalength[i].DepEndDate;
                        }
                        aItemData.results.push({
                            Srno: aItemDatalength[i].Srno,
                            RequestId: aItemDatalength[i].RequestId,
                            Pernr: aItemDatalength[i].Pernr,
                            AppStDate: aItemDatalength[i].AppStDate,
                            AppEndDate: aItemDatalength[i].AppEndDate,
                            Name: aItemDatalength[i].Name,
                            CurrentCadre: aItemDatalength[i].CurrentCadre,
                            CurrZone: aItemDatalength[i].CurrZone,
                            CurrBranch: aItemDatalength[i].CurrBranch,
                            AppDate: aItemDatalength[i].AppDate,
                            RequestStatus: this.requestStatus,
                            Flag: aItemDatalength[i].Flag,
                            OrgName: aItemDatalength[i].OrgName,
                            AppDate: aItemDatalength[i].AppDate,
                            OrgName: aItemDatalength[i].OrgName,
                            DepStDate: deptStartDate,
                            DepEndDate: deptEndDate,
                            DeputedOrgUnit: aItemDatalength[i].DeputedOrgUnit,
                            DeputPosCode: aItemDatalength[i].DeputPosCode,
                            TypeOfDeput: aItemDatalength[i].TypeOfDeput,
                            PositionName: aItemDatalength[i].PositionName,
                            PayrollType: aItemDatalength[i].PayrollType,
                            PayrollArea: aItemDatalength[i].PayrollArea
                        })

                    }
                    oHeadData.Deputation = aItemData;
                    oBackEndModel = this.getOwnerComponent().getModel();
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);
                    oBackEndModel.create(
                        "/HeaderSet", oHeadData, {
                        success: jQuery.proxy(this._fvalidateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });

                }

            },
            _fBackEndInvocationError: function () {
                sap.ui.core.BusyIndicator.hide();
                var data = JSON.parse(error.responseText);
                if (data) {
                    var Mssg = data.error.message.value;
                    sap.m.MessageBox.error(Mssg);
                }

            },
            _fvalidateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (oData.Error !== "") {

                    sap.m.MessageBox.error(oData.Error);
                }
                else {
                    if (oData.Flag === "X") {
                        sap.m.MessageBox.success("Employee is deputed.", {
                            title: "Success",
                            actions: [sap.m.MessageBox.Action.OK],
                            emphasizedAction: sap.m.MessageBox.Action.OK,
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    oBackEndModel.refresh();
                                    that.fnReadCall();


                                }
                            }

                        });

                    }



                    else {

                        sap.m.MessageBox.success("Deputation request has been sent for approval.", {
                            title: "Success",
                            actions: [sap.m.MessageBox.Action.OK],
                            emphasizedAction: sap.m.MessageBox.Action.OK,
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    oBackEndModel.refresh();
                                    that.fnReadCall();


                                }
                            }

                        });

                    }


                }

            },
            fnPressReject: function () {
                this.requestStatus = "R";
                this.fnSubmit();
            },
            fnPressRelease: function () {
                this.requestStatus = "A";
                this.fnSubmit();
            },
            fnPressApply: function () {
                this.requestStatus = "A";
                this.fnSubmit();
            },

            fnChangeStartDate: function (oEvent) {
                debugger;
                var oStartDate = oEvent.getSource().getDateValue();
                if (oStartDate === null) {
                    sap.m.MessageBox.error("Start Date is Mandatory");
                }
                else {
                    Path = oEvent.getSource().getBindingContext("HOTransferLocalMDL").getPath();
                    // that.getView().byId("idJobTable").getModel("HOTransferLocalMDL").setProperty(Path + "/DepStDate", oStartDate); 
                }


            },
            fnChangeEndDate: function (oEvent) {
                debugger;
                var oEndDate = oEvent.getSource().getDateValue();
                if (oEndDate === null) {
                    sap.m.MessageBox.error("End Date is Mandatory");
                } else {
                    Path = oEvent.getSource().getBindingContext("HOTransferLocalMDL").getPath();
                    // that.getView().byId("idJobTable").getModel("HOTransferLocalMDL").setProperty(Path + "/DepEndDate", oEndDate); 
                }


            },
            fnCellClick: function (oEvent) {
                debugger;
                var table = this.getView().byId("idJobTable");
                var index = oEvent.getParameter("rowIndex");
                if (table.isIndexSelected(index) === true) {
                    that.getView().byId("idJobTable").getModel("HOTransferLocalMDL").setProperty("/" + index + "/Flag", "X");

                }
                else {
                    that.getView().byId("idJobTable").getModel("HOTransferLocalMDL").setProperty("/" + index + "/Flag", "");

                }
            },
            handleValueHelp: function (oEvent) {
                Path = oEvent.getSource().getBindingContext("HOTransferLocalMDL").getPath();

                this.theTokenInput = sap.ui.getCore().byId(oEvent.getParameter("id"));
                this.aKeys = ["CODE"];
                this.aDescr = ["TEXT"];
                var oValueHelpDialog = new sap.ui.comp.valuehelpdialog.ValueHelpDialog({
                    basicSearchText: "",
                    title: "Select Position",
                    supportMultiselect: false,
                    supportRanges: false,
                    supportRangesOnly: false,
                    key: this.aKeys[0],
                    descriptionKey: this.aDescr[0],
                    // stretch: sap.ui.Device.system.phone,
                    resizable: true,
                    draggable: true,
                    contentWidth: "200px",
                    ok: function (oControlEvent) {


                        this.theTokenInput.setValue(oControlEvent.getParameters("tokens").tokens[0].getProperty("text"));
                        this.getView().byId("idJobTable").getModel("HOTransferLocalMDL").setProperty(Path + "/DeputPosCode", oControlEvent.getParameters("tokens").tokens[0].getProperty("key"));

                        oValueHelpDialog.close();
                    }.bind(this),

                    cancel: function (oControlEvent) {
                        oValueHelpDialog.close();
                    },

                    afterClose: function () {
                        oValueHelpDialog.destroy();
                    }
                });
                var oColModel = new sap.ui.model.json.JSONModel();
                oColModel.setData({
                    cols: [{
                        label: "Code",
                        template: "CODE"
                    }, {
                        label: "Description",
                        template: "TEXT"
                    }]
                });
                oValueHelpDialog.getTable().setModel(oColModel, "columns");

                var oBackEndModel = this.getOwnerComponent().getModel();
                var aSearch = '', aDepartment = that.getView().byId("idJobTable").getModel("HOTransferLocalMDL").getProperty(Path + "/DeputedOrgUnit");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.callFunction(
                    "/ValueHelp", {
                    method: "GET",
                    urlParameters: {

                        Search: aSearch,
                        Department: aDepartment,

                    },

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var json_zone = new sap.ui.model.json.JSONModel(oData);
                        oValueHelpDialog.getTable().setModel(json_zone);
                        oValueHelpDialog.getTable().bindAggregation("rows", {
                            path: "/results",
                            template: oValueHelpDialog.getTable().getModel("columns")
                        });

                    }.bind(this),

                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)

                });

                var oFilterBar = new sap.ui.comp.filterbar.FilterBar({
                    advancedMode: true,
                    filterBarExpanded: false,
                    showGoOnFB: false,
                    searchEnabled: true,
                    showFilterConfiguration: false,
                    useToolbar: true
                });
                if (oFilterBar.setBasicSearch) {
                    oFilterBar.setBasicSearch(new sap.m.SearchField({
                        showSearchButton: true,
                        placeholder: "Search",
                        search: function (event) {
                            var aSearch = event.getSource().getValue();
                            var oBackEndModel = this.getOwnerComponent().getModel();
                            sap.ui.core.BusyIndicator.show();

                            oBackEndModel.callFunction(
                                "/Valuehelp", {
                                method: "GET",
                                urlParameters: {

                                    Search: aSearch,
                                    Department: aDepartment,

                                },

                                success: function (oData, response) {
                                    sap.ui.core.BusyIndicator.hide();
                                    var json_zone = new sap.ui.model.json.JSONModel(oData);
                                    oValueHelpDialog.getTable().setModel(json_zone);
                                    oValueHelpDialog.getTable().bindAggregation("rows", {
                                        path: "/results",
                                        template: oValueHelpDialog.getTable().getModel("columns")
                                    });

                                }.bind(this),

                                error: function (oError) {
                                    sap.ui.core.BusyIndicator.hide();
                                }.bind(this)

                            });

                        }.bind(this)

                    }));
                }
                oValueHelpDialog.setFilterBar(oFilterBar);
                oValueHelpDialog.open();
                oValueHelpDialog.update();
            },


        });
    });
