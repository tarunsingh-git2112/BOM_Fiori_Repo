sap.ui.define([
    "zfurnreq/controller/BaseController",
    // "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/ui/unified/FileUploaderParameter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, History, JSONModel, Filter, FilterOperator, MessageBox, MessageToast, UploadCollectionParameter, FileUploaderParameter) {
        "use strict";
        var that,
            oAttachModel,
            oTabModel,
            ReqText,
            sPernr,
            sOtherPernr,
            sReqid,
            oSpouseDetails,
            oCategoryModel,
            oItemModel,
            oZoModel,
            oBrModel,
            oScaleModel,
            iTableRowIndex,
            CatName,
            oLocalMDL,
            FileContent,
            QuotationStatus,
            sDoExit,
            sPay,
            sBill,
            oPayloadMDL,
            HeaderMDL;

        return BaseController.extend("zfurnreq.controller.requestView", {
            onInit: function () {

                // IOS Specific Customization (Adi)
                // var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                // if (isIOS) {
                //     var oToolbar = this.byId("IDBAR");
                //     if (oToolbar) {
                //         var aRightContent = oToolbar.getContentRight();


                //         var oSubmitButton = aRightContent.find(function (btn) {
                //             return btn.getText && btn.getText() === "Submit";
                //         });

                //         if (oSubmitButton) {

                //             oToolbar.removeContentRight(oSubmitButton);

                //             oToolbar.addContentMiddle(oSubmitButton);

                //             console.log("Submit button moved to center.");
                //         } else {
                //             console.warn("Submit button not found in contentRight.");
                //         }
                //     } else {
                //         console.warn("Toolbar with ID 'IDBAR' not found.");
                //     }
                // }

                that = this;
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
                                    text: "Back",
                                    type: "Emphasized",
                                    visible: "{oGlobalModel>/Back}",
                                    press: this.onPressNavBack.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Download Sanction Letter",
                                    type: "Emphasized",
                                    visible: "{oGlobalModel>/SLetter}",
                                    press: this.onPressPreview.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Emphasized",
                                    id: "idSubmit",
                                    visible: true,
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("requestView").attachPatternMatched(this.onObjectMatched, this);
            },
            onObjectMatched: function (oEvent) {


                ReqText = oEvent.getParameter('arguments').RequestText;
                sReqid = oEvent.getParameter('arguments').Reqid;
                sPernr = oEvent.getParameter('arguments').Pernr;
                var DoExit = oEvent.getParameter('arguments').DoExit;

                if (sReqid === undefined) {
                    sReqid = "";
                } else {
                    sReqid = sReqid;
                }

                that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);

                if (sReqid === '') {
                    that.getView().getModel("oGlobalModel").setProperty("/Editable", true);  // CategoryName Editable
                    that.getView().getModel("oGlobalModel").setProperty("/Editable1", true); // Date of Restoration Editable
                    // that.getView().getModel("oGlobalModel").setProperty("/CheckBoxFlag", true);
                    that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
                    that.getView().getModel("oGlobalModel").setProperty("/aVisible", true);
                    that.getView().getModel("oGlobalModel").setProperty("/dVisible", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Back", true);
                    that.getView().getModel("oGlobalModel").setProperty("/AttachQout", true);
                    that.getView().getModel("oGlobalModel").setProperty("/AttachBill", true);
                    that.getView().getModel("oGlobalModel").setProperty("/EditableSpouse", true);
                    that.getView().getModel("oGlobalModel").setProperty("/a1Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/q1Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/c1Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/a2Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/q2Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/c2Recom", false);

                }
                else {
                    that.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Editable1", false);
                    // that.getView().getModel("oGlobalModel").setProperty("/CheckBoxFlag", false);
                    that.getView().getModel("oGlobalModel").setProperty("/DRVRS", true);
                    that.getView().getModel("oGlobalModel").setProperty("/aVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/dVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Back", false);
                    that.getView().getModel("oGlobalModel").setProperty("/AttachBill", false);
                    that.getView().getModel("oGlobalModel").setProperty("/AttachQout", false);
                    that.getView().getModel("oGlobalModel").setProperty("/EditableSpouse", false);
                    that.getView().getModel("oGlobalModel").setProperty("/a1Recom", true);
                    that.getView().getModel("oGlobalModel").setProperty("/c1Recom", true);
                    that.getView().getModel("oGlobalModel").setProperty("/a2Recom", true);
                    that.getView().getModel("oGlobalModel").setProperty("/c2Recom", true);
                    that.getView().getModel("oGlobalModel").setProperty("/q1Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/q2Recom", false);
                    if (ReqText.includes('QU')) {
                        that.getView().getModel("oGlobalModel").setProperty("/a1Recom", false);
                        that.getView().getModel("oGlobalModel").setProperty("/a2Recom", false);
                        that.getView().getModel("oGlobalModel").setProperty("/q1Recom", true);
                        that.getView().getModel("oGlobalModel").setProperty("/q2Recom", true);
                    }

                }
                // this._fnVisibilityReq();

                FileContent = [];

                var obj = {
                };
                oAttachModel = new sap.ui.model.json.JSONModel(obj);
                oAttachModel.setData([]);
                that.getView().setModel(oAttachModel, "AttachData");

                oTabModel = new sap.ui.model.json.JSONModel();
                that.getView().setModel(oTabModel, "oTabModel");
                oTabModel.setDefaultBindingMode("TwoWay");

                oSpouseDetails = new sap.ui.model.json.JSONModel();
                that.getView().setModel(oSpouseDetails, "oSpouseDetails");

                oCategoryModel = new sap.ui.model.json.JSONModel();
                that.getView().setModel(oCategoryModel, "oCategoryModel");

                //VH Models
                oItemModel = new sap.ui.model.json.JSONModel();
                that.getView().setModel(oItemModel, "oItemModel");

                oZoModel = new sap.ui.model.json.JSONModel();
                that.getView().setModel(oZoModel, "oZoModel");

                oBrModel = new sap.ui.model.json.JSONModel();
                that.getView().setModel(oBrModel, "oBrModel");

                oScaleModel = new sap.ui.model.json.JSONModel();
                that.getView().setModel(oScaleModel, "oScaleModel");

                HeaderMDL = new sap.ui.model.json.JSONModel();
                that.getView().setModel(HeaderMDL, "HeaderMDL");

                sOtherPernr = '';

                this.getView().getModel("oGlobalModel").setProperty("/SpouseY", false);

                if (ReqText.includes('VRS')) {
                    sDoExit = DoExit.replaceAll('-', '.');
                } else {
                    sDoExit = '';
                }

                // Added on 03.04.2026 (Adii)

                if (ReqText === "HD" && (!sReqid || sReqid === "")) {
                    this._loadBlankHistoricalData();
                    return;
                }


                this._fnRequestData();

            },

            _loadBlankHistoricalData: function () {

                this.getView().getModel("oGlobalModel").setProperty("/Editable", true);
                this.getView().getModel("oGlobalModel").setProperty("/HData", true);

                var oBlankHD = {
                    Item: [],
                    Attachment: [],
                    HistDeclaration1: false,
                    HistDeclaration2: false
                };

                this.getView().setModel(new sap.ui.model.json.JSONModel(oBlankHD), "oLocalMDL");
                this.getView().setModel(new sap.ui.model.json.JSONModel([]), "oTabModel");
                this.onChangeCategory();
            },

            // Table Get Call
            _fnRequestData: function () {

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderSet(Reqid='" + sReqid + "',Pernr='" + sPernr + "',ReqType='" + ReqText + "',OtherPernr='" + sOtherPernr + "',DateOfExit='" + sDoExit + "')", {
                    urlParameters: {
                        "$expand": "Attachment,Item,History"
                    },
                    success: (that._fGetReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            // Table Success Call
            _fGetReqDataSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();

                var SpouseName = oData.SpouseName;
                QuotationStatus = oData.QuotationStatus;

                //Flags for visibility of the fields (09.08.2023)
                sPay = oData.PaymentReceived;
                sBill = oData.BiilsReceived;

                that.getView().getModel("oSpouseDetails").setProperty("/TEXT", SpouseName);

                that.getView().getModel("oTabModel").setData(oData.Item.results);
                that.getView().getModel("oGlobalModel").setProperty("/Rowlen", oData.Item.results.length);

                // oLocalMDL = new sap.ui.model.json.JSONModel();
                // that.getView().setModel(oLocalMDL, "oLocalMDL");
                // oLocalMDL.setDefaultBindingMode("TwoWay");

                that.getView().getModel("HeaderMDL").setData(oData);

                //Local model maintained for Backend calculation for HD (10.08.2023)
                if (ReqText.includes('HD')) {

                    oLocalMDL = new sap.ui.model.json.JSONModel();
                    that.getView().setModel(oLocalMDL, "oLocalMDL");
                    oLocalMDL.setDefaultBindingMode("TwoWay");

                    that.getView().getModel("oLocalMDL").setData(oData);
                }

                // Total Basic Cost Calculation for Declare & VRS Screens
                if ((ReqText.includes('DR')) || (ReqText.includes('VRS'))) {
                    var Basic = 0, Restored = 0, Recovered = 0, CurrYearDep = 0;
                    for (let i = 0; i < oData.Item.results.length; i++) {
                        Basic = Basic + Number(oData.Item.results[i].BasicCost);
                        if (ReqText.includes('DR')) {
                            Restored = Restored + Number(oData.Item.results[i].BasicCost); //New property added for DR
                            Recovered = Recovered + Number(oData.Item.results[i].AmtToBeRecovered); //New property added for DR
                            CurrYearDep = Basic - Recovered;
                        } else if (ReqText.includes('VRS')) {
                            Recovered = Recovered + Number(oData.Item.results[i].VrsAmtRec);
                        }
                    }

                    that.getView().getModel("oLocalMDL").setProperty("/TotalBasicCost", parseFloat(Basic).toFixed(2));

                    if (ReqText.includes('DR')) {
                        that.getView().getModel("oLocalMDL").setProperty("/TotalAmtToBeRestored", parseFloat(Restored).toFixed(2));
                        that.getView().getModel("oLocalMDL").setProperty("/CurrYearDepreciation", parseFloat(CurrYearDep).toFixed(2));
                    } else if (ReqText.includes('VRS')) {
                        that.getView().getModel("oLocalMDL").setProperty("/TotalAmtToBeRecovered", parseFloat(Recovered).toFixed(2));
                    }
                }

                // Spouse Details Visible of Get data
                if (oData.SpouseInBom == "Y") {
                    that.getView().getModel("oGlobalModel").setProperty("/SpouseY", true);
                } else {
                    that.getView().getModel("oGlobalModel").setProperty("/SpouseY", false);
                }


                // Attachment Get Data
                if (oData.Attachment.results) {
                    for (let j = 0; j < oData.Attachment.results.length; j++) {
                        for (let i = 0; i < oTabModel.oData.length; i++) {
                            if (oData.Attachment.results[j].Rowno == oTabModel.oData[i].Rowno) {
                                if (ReqText.includes('BR') || ReqText.includes('HD')) {
                                    oTabModel.oData[i].BRAttach = {};
                                    oTabModel.oData[i].BRAttach.FileName = oData.Attachment.results[j].FileName;
                                    oTabModel.oData[i].BRAttach.MimeType = oData.Attachment.results[j].MimeType;
                                    oTabModel.oData[i].BRAttach.Value = oData.Attachment.results[j].Value;
                                    oTabModel.oData[i].BRAttach.URL = oData.Attachment.results[j].URL;
                                } else if ((ReqText.includes('QU'))) {
                                    if (QuotationStatus == "APPROVED") {
                                        if (oData.Attachment.results[j].AttachmentType == "BILL") {
                                            oTabModel.oData[i].BRAttach = {};
                                            oTabModel.oData[i].BRAttach.FileName = oData.Attachment.results[j].FileName;
                                            oTabModel.oData[i].BRAttach.MimeType = oData.Attachment.results[j].MimeType;
                                            oTabModel.oData[i].BRAttach.Value = oData.Attachment.results[j].Value;
                                            oTabModel.oData[i].BRAttach.URL = oData.Attachment.results[j].URL;
                                        }
                                        if (oData.Attachment.results[j].AttachmentType == "QUOTATION") {
                                            oTabModel.oData[i].Attach = {};
                                            oTabModel.oData[i].Attach.FileName = oData.Attachment.results[j].FileName;
                                            oTabModel.oData[i].Attach.MimeType = oData.Attachment.results[j].MimeType;
                                            oTabModel.oData[i].Attach.Value = oData.Attachment.results[j].Value;
                                            oTabModel.oData[i].Attach.URL = oData.Attachment.results[j].URL;
                                        }
                                    } else {
                                        oTabModel.oData[i].Attach = {};
                                        oTabModel.oData[i].Attach.FileName = oData.Attachment.results[j].FileName;
                                        oTabModel.oData[i].Attach.MimeType = oData.Attachment.results[j].MimeType;
                                        oTabModel.oData[i].Attach.Value = oData.Attachment.results[j].Value;
                                        oTabModel.oData[i].Attach.URL = oData.Attachment.results[j].URL;
                                    }
                                }

                            }
                        }
                    }
                }
                oTabModel.refresh();

                that.onChangeCategory();

                that._fnVisibilityReq(oData);

                // that._fnEditTable();                

                // if ((ReqText.includes('QU')) && (QuotationStatus == "APPROVED")) {
                //     that.getView().getModel("oGlobalModel").setProperty("/BRAttach", true);
                //     that.getView().getModel("oGlobalModel").setProperty("/aVisible", false);
                //     that.getView().getModel("oGlobalModel").setProperty("/dVisible", false);
                //     if (oData.NextApprover === '00000000') {
                //         that.getView().getModel("oGlobalModel").setProperty("/AttachBill", true);
                //         that.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                //     } else {
                //         that.getView().getModel("oGlobalModel").setProperty("/AttachBill", false);
                //         that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                //     }
                //     // } else if (ReqText.includes('QU')) {

                //     //     that.getView().getModel("oGlobalModel").setProperty("/AttachBill", true);
                //     //     that.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                //     //     that.getView().getModel("oGlobalModel").setProperty("/aVisible", true);
                //     //     that.getView().getModel("oGlobalModel").setProperty("/dVisible", true);
                //     //     // that.getView().getModel("oGlobalModel").setProperty("/BRAttach", false);
                //     //     // that.getView().getModel("oGlobalModel").setProperty("/AttachBill", false);
                //     //     // that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                //     //     // that.getView().getModel("oGlobalModel").setProperty("/aVisible", false);
                //     //     // that.getView().getModel("oGlobalModel").setProperty("/dVisible", false);
                //     // }
                // } else if (ReqText.includes('HD')) {
                //     if (oData.Item.results.length >= 1) {
                //         that.getView().getModel("oGlobalModel").setProperty("/Declare2", false);
                //     }
                //     if (oData.HistDeclaration2 === true) {
                //         that.getView().getModel("oGlobalModel").setProperty("/Declare2", true);
                //     }
                // }
            },

            handleSelectionChange: function (oEvent) {
                var SegButton = oEvent.getSource().getSelectedKey();
                if (SegButton === "Y") {
                    that.getView().getModel("oGlobalModel").setProperty("/SpouseY", true);
                } else {
                    that.getView().getModel("oGlobalModel").setProperty("/SpouseY", false);
                }
            },

            //Completed Attempts Validation (27.10.2023)
            onChangeAttempt: function () {
                debugger;
                if ((that.getView().byId("idReqTable").getModel("oTabModel").getData().length >= 1) && (that.getView().byId("idCAttempt").getValue() == '0')) {
                    var msg = "Completed Attempt should not be 0.";
                    MessageBox.error(msg, {
                        title: "Error"
                    });
                    that.getView().byId("idCAttempt").setValue('');
                }
            },

            // Visibility of Table 
            _fnVisibilityReq: function (oData) {

                if (ReqText.includes('BR')) {
                    that.getView().getModel("oGlobalModel").setProperty("/BillReim", true);
                    that.getView().getModel("oGlobalModel").setProperty("/NotHD", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Quotation", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevFur", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevVRS", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevVRS1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
                    that.getView().getModel("oGlobalModel").setProperty("/DRVRSDec", false);
                    that.getView().getModel("oGlobalModel").setProperty("/QuoDec", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SuccUp", false);
                    that.getView().getModel("oGlobalModel").setProperty("/QSuccUp", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Common", true);
                    that.getView().getModel("oGlobalModel").setProperty("/BRAttach", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Items", true);
                    that.getView().getModel("oGlobalModel").setProperty("/HData", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Declare2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);

                    if (oData.ClaimStatus === 'APPROVED') {
                        that.getView().getModel("oGlobalModel").setProperty("/SLetter", true);
                    }
                    // if (that.getView().getModel("oLocalMDL").getProperty("/ClaimStatus") === 'APPROVED') {
                    //     that.getView().getModel("oGlobalModel").setProperty("/SLetter", true);
                    // }
                    if (sPay) {
                        that.getView().getModel("oGlobalModel").setProperty("/SuccUp", true);
                    }
                    // that.getView().getModel("oGlobalModel").setProperty("/aVisible", true);
                }
                else if (ReqText.includes('QU')) {
                    that.getView().getModel("oGlobalModel").setProperty("/Quotation", true);
                    that.getView().getModel("oGlobalModel").setProperty("/NotHD", true);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevFur", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevVRS", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevVRS1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
                    that.getView().getModel("oGlobalModel").setProperty("/DRVRSDec", false);
                    that.getView().getModel("oGlobalModel").setProperty("/QuoDec", true);
                    that.getView().getModel("oGlobalModel").setProperty("/SuccUp", false);
                    that.getView().getModel("oGlobalModel").setProperty("/QSuccUp", false);
                    that.getView().getModel("oGlobalModel").setProperty("/BRAttach", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Common", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Items", true);
                    that.getView().getModel("oGlobalModel").setProperty("/HData", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Declare2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);

                    // if (that.getView().getModel("oLocalMDL").getProperty("/QuotationStatus") === 'APPROVED') {
                    if (oData.QuotationStatus === 'APPROVED') {
                        that.getView().getModel("oGlobalModel").setProperty("/SLetter", true);
                        that.getView().getModel("oGlobalModel").setProperty("/BRAttach", true);
                        that.getView().getModel("oGlobalModel").setProperty("/aVisible", false);
                        that.getView().getModel("oGlobalModel").setProperty("/dVisible", false);
                        if (oData.NextApprover === '00000000') {
                            that.getView().getModel("oGlobalModel").setProperty("/AttachBill", true);
                            that.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                        } else {
                            that.getView().getModel("oGlobalModel").setProperty("/AttachBill", false);
                            that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                        }
                    }

                    if (sPay && sBill) {
                        that.getView().getModel("oGlobalModel").setProperty("/SuccUp", true);
                        that.getView().getModel("oGlobalModel").setProperty("/QSuccUp", true);
                    }

                    // that.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                    // that.getView().getModel("oGlobalModel").setProperty("/aVisible", false);
                }
                else if (ReqText.includes('DR')) {
                    that.getView().getModel("oGlobalModel").setProperty("/Quotation", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevFur", true);
                    that.getView().getModel("oGlobalModel").setProperty("/NotHD", true);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", true);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevVRS", true);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevVRS1", false);
                    // that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
                    that.getView().getModel("oGlobalModel").setProperty("/QuoDec", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SuccUp", false);
                    that.getView().getModel("oGlobalModel").setProperty("/QSuccUp", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Common", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Editable1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/RestorationFlag", false); // Eligible for Restoration Editable
                    that.getView().getModel("oGlobalModel").setProperty("/aVisible", false);
                    // that.getView().getModel("oGlobalModel").setProperty("/dVisible", true);
                    that.getView().getModel("oGlobalModel").setProperty("/BRAttach", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Items", false);
                    that.getView().getModel("oGlobalModel").setProperty("/HData", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Declare2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);
                    that.getView().getModel("oGlobalModel").setProperty("/DRVRSDec", true);

                    if (sPay) {
                        that.getView().getModel("oGlobalModel").setProperty("/SuccUp", true);
                    }

                }
                // else if (ReqText.includes('PF')) {
                //     that.getView().getModel("oGlobalModel").setProperty("/PrevFur", true);
                //     that.getView().getModel("oGlobalModel").setProperty("/PrevFur", true);
                //     that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", false);
                //     that.getView().getModel("oGlobalModel").setProperty("/Quotation", false);
                //     that.getView().getModel("oGlobalModel").setProperty("/Common", false);
                //     that.getView().getModel("oGlobalModel").setProperty("/Items", false);
                //     that.getView().getModel("oGlobalModel").setProperty("/HData", false);

                // }
                else if (ReqText.includes('VRS')) {
                    that.getView().getModel("oGlobalModel").setProperty("/PrevVRS", true);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevVRS1", true);
                    // that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
                    that.getView().getModel("oGlobalModel").setProperty("/QuoDec", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SuccUp", false);
                    that.getView().getModel("oGlobalModel").setProperty("/QSuccUp", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Quotation", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevFur", true);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Common", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Editable1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/RestorationFlag", false); // Eligible for Restoration Editable
                    that.getView().getModel("oGlobalModel").setProperty("/aVisible", false);
                    // that.getView().getModel("oGlobalModel").setProperty("/dVisible", true);
                    that.getView().getModel("oGlobalModel").setProperty("/BRAttach", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Items", false);
                    that.getView().getModel("oGlobalModel").setProperty("/HData", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Declare2", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);
                    that.getView().getModel("oGlobalModel").setProperty("/DRVRSDec", true);


                    if (sPay) {
                        that.getView().getModel("oGlobalModel").setProperty("/SuccUp", true);
                    }

                }
                else if (ReqText.includes('HD')) {
                    that.getView().getModel("oGlobalModel").setProperty("/HData", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Declare2", true);
                    that.getView().getModel("oGlobalModel").setProperty("/NotHD", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevVRS", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevVRS1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/DRVRS", false);
                    that.getView().getModel("oGlobalModel").setProperty("/QuoDec", false);
                    that.getView().getModel("oGlobalModel").setProperty("/DRVRSDec", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SuccUp", false);
                    that.getView().getModel("oGlobalModel").setProperty("/QSuccUp", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Quotation", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevFur", false);
                    that.getView().getModel("oGlobalModel").setProperty("/PrevFur1", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Common", false);
                    // that.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                    // that.getView().getModel("oGlobalModel").setProperty("/aVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/BRAttach", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Items", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SLetter", false);
                    that.getView().getModel("oGlobalModel").setProperty("/a1Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/q1Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/c1Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/a2Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/q2Recom", false);
                    that.getView().getModel("oGlobalModel").setProperty("/c2Recom", false);

                    if (oData.Item.results.length >= 1) {
                        that.getView().getModel("oGlobalModel").setProperty("/Declare2", false);
                    }
                    if (oData.HistDeclaration2 === true) {
                        that.getView().getModel("oGlobalModel").setProperty("/Declare2", true);
                    }
                }


            },

            // //Editability of Table for "DR" 
            // _fnEditTable: function () {

            //     if (ReqText.includes('DR') || ReqText.includes('VRS')) {
            //         that.getView().getModel("oGlobalModel").setProperty("/Editable", false);
            //         that.getView().getModel("oGlobalModel").setProperty("/EditableSpouse", true);
            //         that.getView().getModel("oGlobalModel").setProperty("/Editable1", false); // Date of Restoration Editable
            //         that.getView().getModel("oGlobalModel").setProperty("/RestorationFlag", false); // Eligible for Restoration Editable
            //         that.getView().getModel("oGlobalModel").setProperty("/aVisible", false); // Add/Delete button visibility
            //         that.getView().getModel("oGlobalModel").setProperty("/dVisible", true); // declaration editable
            //     }
            //     // else {
            //     //     that.getView().getModel("oGlobalModel").setProperty("/Editable", true);
            //     //     that.getView().getModel("oGlobalModel").setProperty("/EditableSpouse", true);
            //     //     that.getView().getModel("oGlobalModel").setProperty("/Editable1", true); // Date of Restoration Editable
            //     //     that.getView().getModel("oGlobalModel").setProperty("/RestorationFlag", true); // Eligible for Restoration Editable
            //     //     that.getView().getModel("oGlobalModel").setProperty("/aVisible", true); // Add/Delete button visibility
            //     //     that.getView().getModel("oGlobalModel").setProperty("/dVisible", true); // declaration editable
            //     // }
            // },

            // Table row addition.
            onPressAdd: function () {

                var table = this.getView().byId("idReqTable").getModel("oTabModel").getData();
                var attachRowAddFlag = true;
                if ((ReqText.includes('BR')) || (ReqText.includes('QU'))) {
                    if (table.length > 0) {
                        for (var i = 0; i < table.length; i++) {
                            if ((table[i].CategoryName == "") || (table[i].ItemName == "") || table[i].BasicCost == "") {
                                attachRowAddFlag = false;
                            }
                        }
                    }
                }
                if (attachRowAddFlag) {
                    // var Model = this.getView().getModel("oTabModel").getData();
                    var Model = this.getView().byId("idReqTable").getModel("oTabModel").getData();
                    Model.push({
                        Rowno: (Model.length + 1).toString(),
                        CategoryName: "",
                        ItemName: "",
                        ItemDesc: "",
                        BasicCost: "",
                        Sgst: "",
                        Cgst: "",
                        Igst: "",
                        TotalItemGst: "",
                        TotalItemCost: "",
                        VendorsName: "",
                        VendorsBankName: "",
                        VendorsBankBrName: "",
                        VendorsBankAccNo: "",
                        ItemIssueZone: "",
                        ItemIssueBranch: "",
                        IfscCode: "",
                        Attach: {},
                        BRAttach: {},
                        IgstEnabled: true,
                        SgstEnabled: true,
                        CgstEnabled: true,
                    });
                    this.getView().getModel("oTabModel").setData(Model);

                    let sRowlen = that.getView().getModel("oTabModel").getData().length;
                    that.getView().getModel("oGlobalModel").setProperty("/Rowlen", sRowlen);

                    // var oTable = this.getView().byId("idReqTable").getRows();
                    // var value = table.length;
                    // oTable[value - 1].setSelectedIndex(true);
                } else {
                    var msg = "Please select Category Name, Item Name and Basic Cost before adding a new row";
                    sap.m.MessageBox.warning(msg, {
                        title: "Information"
                    });
                }
            },

            //Delete table row
            onPressDelete: function (oEvent) {

                var selectedItem = this.getView().byId("idReqTable").getSelectedIndices();
                var oModel = this.getView().getModel("oTabModel");
                var oData = oModel.getData();
                //Multiple delete rows...
                for (var i = selectedItem.length - 1; i >= 0; --i) {
                    oData.splice(selectedItem[i], 1);
                    oModel.refresh();
                }

                for (var i = 0; i < oData.length; i++) {

                    oData[i].Rowno = (i + 1).toString();

                }
                this.getView().getModel("oTabModel").setData(oData);

                this.getView().byId("idReqTable").clearSelection();
            },

            //Attachment fn starts...
            onFileUploadPress: function (oEvent) {
                // sap.ui.core.BusyIndicator.show(0);

                var SrNo = oEvent.getSource().getBindingContext("oTabModel").getObject().Rowno;
                var index = SrNo - 1;
                this.getFileReader(oEvent, index);
            },

            onFileUploadPressQU: function (oEvent) {
                // sap.ui.core.BusyIndicator.show(0);

                var SrNo = oEvent.getSource().getBindingContext("oTabModel").getObject().Rowno;
                var index = SrNo - 1;
                this.getFileReader(oEvent, index);
            },

            getFileReader: function (e, index) {
                var that = this;
                var oFileToRead = e.getParameters().files["0"];
                // Get Value
                var reader = new FileReader();
                reader.onload = function (readerEvt) {
                    var binaryString;
                    if (!readerEvt) {
                        binaryString = reader.content;
                    } else {
                        binaryString = readerEvt.target.result;
                    }
                    var base64 = btoa(binaryString);
                    var xfdata = {
                        FileName: (oFileToRead.name).toString(),
                        MimeType: (oFileToRead.type).toString(),
                        Value: base64
                    };
                    if (ReqText.includes('BR') || ReqText.includes('HD')) {
                        oTabModel.oData[index].BRAttach = xfdata;
                    } else if (ReqText.includes('QU')) {
                        if (QuotationStatus == "APPROVED") {
                            oTabModel.oData[index].BRAttach = xfdata;
                        } else {
                            oTabModel.oData[index].Attach = xfdata;
                        }
                    }
                    that.getView().getModel("oTabModel").refresh();
                };
                reader.readAsBinaryString(oFileToRead);

                // sap.ui.core.BusyIndicator.hide();
            },

            //Creating a blob to store Value-base64 to open attachments locally
            base64ToBlob: function (base64, type) {
                const binStr = atob(base64);
                const len = binStr.length;
                const arr = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    arr[i] = binStr.charCodeAt(i);
                }
                return new Blob([arr], { type: type });
            },

            //Sanction letter preview
            onPressPreview: function () {
                var opdfViewer = new sap.m.PDFViewer();
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var sSource = sServiceURL + "/AttachmentSet(Pernr='" + sPernr + "',Reqid='" + sReqid + "',FileName='',Flag='S')/$value";
                opdfViewer.setSource(sSource);
                opdfViewer.setShowDownloadButton(false);
                opdfViewer.setTitle("Sanction Letter");
                opdfViewer.open();
            },

            //Fn to open the attachments
            handleLinkQUPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oTabModel").getObject().Attach;
                if (obj.URL) {
                    window.open(URL);
                } else {
                    const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                    const url = URL.createObjectURL(blob);
                    window.open(url);
                }
            },

            //Fn to open the attachments
            handleLinkBRPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oTabModel").getObject().BRAttach;
                if (obj.URL) {
                    window.open(URL);
                } else {
                    const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                    const url = URL.createObjectURL(blob);
                    window.open(url);
                }
            },

            //End for attachment fn. from onPressUpload() till here..

            // Table Calculation for Basic Cost, GST
            onChangeCalculate: function () {
                var oTable = this.getView().getModel("oTabModel"),
                    rowSet = oTable.getData();
                // Basic Cost, SGST, CGST Validation 
                for (let i = 0; i < oTable.oData.length; i++) {
                    var Basic = oTable.oData[i].BasicCost,
                        SGST = oTable.oData[i].Sgst,
                        CGST = oTable.oData[i].Cgst,
                        IGST = oTable.oData[i].Igst;
                    // var Value = that.getView().getModel("oTabModel").oData[i].Sgst;
                    if (Basic) {
                        if (Basic <= "0") {
                            var msg = "Basic cost should be more than 0/- Rupees.";
                            MessageBox.error(msg, {
                                title: "Error"
                            });
                            oTable.oData[i].BasicCost = '';
                            return;
                        }
                    }
                    if (!ReqText.includes('HD')) {
                        if (Basic) {
                            if (Basic < 5000) {
                                var msg = "Basic cost should be more than 5000/- Rupees.";
                                MessageBox.error(msg, {
                                    title: "Error"
                                });
                                oTable.oData[i].BasicCost = '';
                                return;
                            }
                        }
                    }
                    if (SGST) {
                        if (SGST <= "0") {
                            var msg = "SGST should be more than 0/- Rupees.";
                            MessageBox.error(msg, {
                                title: "Error"
                            });
                            oTable.oData[i].Sgst = '';
                            return;
                        }
                    }
                    if (CGST) {
                        if (CGST <= "0") {
                            var msg = "CGST should be more than 0/- Rupees.";
                            MessageBox.error(msg, {
                                title: "Error"
                            });
                            oTable.oData[i].Cgst = '';
                            return;
                        }
                    }
                    if (IGST) {
                        if (IGST <= "0") {
                            var msg = "IGST should be more than 0/- Rupees.";
                            MessageBox.error(msg, {
                                title: "Error"
                            });
                            oTable.oData[i].Igst = '';
                            return;
                        }
                    }
                    if (SGST && CGST) {
                        if (SGST != CGST) {
                            var msg = "SGST and CGST should be equal.";
                            MessageBox.error(msg, {
                                title: "Error"
                            });
                            oTable.oData[i].Sgst = '';
                            oTable.oData[i].Cgst = '';
                            return;
                        }
                        else {
                            oTable.oData[i].IgstEnabled = false;
                        }
                    }
                    else if (SGST || CGST) {
                        oTable.oData[i].IgstEnabled = false;
                    }
                    else if (IGST) {
                        oTable.oData[i].SgstEnabled = false;
                        oTable.oData[i].CgstEnabled = false;
                    }
                    else {
                        oTable.oData[i].SgstEnabled = true;
                        oTable.oData[i].CgstEnabled = true;
                        oTable.oData[i].IgstEnabled = true;
                    }
                }
                var totBasicAmt = 0,
                    totGst = 0,
                    totCost = 0;
                if (rowSet.length > 0) {
                    for (var i = 0; i < rowSet.length; i++) {
                        rowSet[i].TotalItemGst = (Number(rowSet[i].Sgst) + Number(rowSet[i].Cgst) + Number(rowSet[i].Igst)).toString();
                        rowSet[i].TotalItemCost = (Number(rowSet[i].BasicCost) + Number(rowSet[i].TotalItemGst)).toString();
                        totBasicAmt = (totBasicAmt + Number(rowSet[i].BasicCost));
                        totGst = (totGst + Number(rowSet[i].TotalItemGst));
                        totCost = (totCost + Number(rowSet[i].TotalItemCost));
                    }
                    this.getView().getModel("oLocalMDL").setProperty("/TotalBasicCost", parseFloat(totBasicAmt).toFixed(2));
                    this.getView().getModel("oLocalMDL").setProperty("/TotalGst", parseFloat(totGst).toFixed(2));
                    this.getView().getModel("oLocalMDL").setProperty("/TotalCost", parseFloat(totCost).toFixed(2));
                }
                else {
                    this.getView().getModel("oLocalMDL").setProperty("/TotalBasicCost", "");
                    this.getView().getModel("oLocalMDL").setProperty("/TotalGst", "");
                    this.getView().getModel("oLocalMDL").setProperty("/TotalCost", "");
                }
                oTabModel.refresh();
            },

            // Table Drop down for Category
            onChangeCategory: function () {
                sap.ui.core.BusyIndicator.show(0);

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.callFunction("/ValueHelp", {
                    urlParameters: {
                        Pernr: sPernr,
                        Flag: "C",
                        Zone: '',
                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();

                        oCategoryModel.setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                })
            },

            //Table dropdown for Item name (Adii-04.04.2026)
            onCategorySelect: function (oEvent) {

                let sRowID = oEvent.getSource().oParent.sId.split('-');
                sRowID = sRowID[sRowID.length - 1];
                iTableRowIndex = Number(sRowID.slice(3));

                var rowData = oTabModel.getProperty("/")[iTableRowIndex];
                if (!rowData) {
                    // MessageBox.warning("Please add a row before selecting a Category.");
                    return;
                }
                var vCatName = rowData.CategoryName;

                sap.ui.core.BusyIndicator.show(0);

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.callFunction("/ValueHelp", {
                    urlParameters: {
                        Pernr: sPernr,
                        Flag: vCatName,
                        Zone: '',
                    },
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        oItemModel.setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });
            },

            //Dialog box for the items...
            onItemChange: function (oEvent) {

                if (!that.valueHelpItem) {
                    that.valueHelpItem = new sap.m.SelectDialog({
                        title: 'Items',
                        contentHeight: '30%',
                        contentWidth: '15%',
                        search: function (oEvent) {
                            var sValue = oEvent.getParameter("value");
                            var oFilter = new Filter("TEXT", FilterOperator.Contains, sValue);
                            var oBinding = oEvent.getParameter("itemsBinding");
                            oBinding.filter([oFilter]);
                        },
                        confirm: function (oEvent) {

                            oTabModel.getProperty("/")[iTableRowIndex].ItemName = oEvent.getParameters().selectedItem.getProperty("label");

                            oTabModel.refresh();
                            oTabModel.updateBindings();
                            // that.valueHelpItem.destroy();
                        },
                        items: {
                            path: 'oItemModel>/',
                            template: new sap.m.DisplayListItem({
                                label: '{oItemModel>TEXT}',
                                type: 'Active'
                            })
                        }
                    });

                    that.getView().addDependent(that.valueHelpItem);
                }

                that.valueHelpItem.open();
            },

            // Function Import for Branch and Zone VH (29.08.2023)
            onZoneVH: function (oEvent) {

                let oCtx = oEvent.getSource().getBindingContext("oTabModel");

                if (!oCtx) {
                    MessageBox.warning("Please add an item row before selecting Zone.");
                    return;
                }
                this._zoneRowPath = oCtx.getPath();

                sap.ui.core.BusyIndicator.show(0);

                let oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.callFunction("/ValueHelp", {
                    urlParameters: {
                        Pernr: sPernr,
                        Flag: "Z",
                        Zone: ""
                    },
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        oZoModel.setData(oData.results);
                        that._getZoneVH();
                    },
                    error: (that._fBackEndInvocationError)
                });
            },
            onBranchVH: function (oEvent) {

                let oCtx = oEvent.getSource().getBindingContext("oTabModel");

                if (!oCtx) {
                    MessageBox.warning("Please add an item row before selecting Branch.");
                    return;
                }
                this._branchRowPath = oCtx.getPath();
                let oModel = that.getView().getModel("oTabModel");
                let rowData = oModel.getProperty(this._branchRowPath);

                let vHZone = rowData.ItemIssueZone || "";

                sap.ui.core.BusyIndicator.show(0);

                let oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.callFunction("/ValueHelp", {
                    urlParameters: {
                        Pernr: sPernr,
                        Flag: "B",
                        Zone: vHZone
                    },
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        oBrModel.setData(oData.results);
                        that._getBranchVH();
                    },
                    error: (that._fBackEndInvocationError)
                });
            },

            _getZoneVH: function () {

                if (!that.valueHelpZone) {
                    that.valueHelpZone = new sap.m.SelectDialog({
                        title: "Zone",

                        confirm: function (oEvent) {

                            var selected = oEvent.getParameter("selectedItem");
                            if (!selected) return;

                            var sZone = selected.getProperty("label");

                            let sPath = that._zoneRowPath;
                            let oModel = that.getView().getModel("oTabModel");
                            let sFieldPath = sPath + "/ItemIssueZone";
                            oModel.setProperty(sFieldPath, sZone);
                            oModel.refresh(true);
                        },
                        items: {
                            path: "oZoModel>/",
                            template: new sap.m.DisplayListItem({
                                label: "{oZoModel>CODE}",
                                value: "{oZoModel>TEXT}"
                            })
                        }
                    });

                    that.getView().addDependent(that.valueHelpZone);
                }

                that.valueHelpZone.open();
            },

            _getBranchVH: function () {

                if (!that.valueHelpBranch) {
                    that.valueHelpBranch = new sap.m.SelectDialog({
                        title: "Branch",

                        search: function (oEvent) {
                            var sValue = oEvent.getParameter("value");
                            var oFilter;

                            if (/\d/.test(sValue)) {
                                oFilter = new Filter("CODE", FilterOperator.Contains, sValue);
                            } else {
                                oFilter = new Filter("TEXT", FilterOperator.Contains, sValue);
                            }

                            oEvent.getParameter("itemsBinding").filter([oFilter]);
                        },

                        confirm: function (oEvent) {

                            var selected = oEvent.getParameter("selectedItem");
                            if (!selected) return;

                            var sBranch = selected.getProperty("label");
                            let sPath = that._branchRowPath;
                            let oModel = that.getView().getModel("oTabModel");
                            let sFieldPath = sPath + "/ItemIssueBranch";

                            oModel.setProperty(sFieldPath, sBranch);
                            oModel.refresh(true);
                        },

                        items: {
                            path: "oBrModel>/",
                            template: new sap.m.DisplayListItem({
                                label: "{oBrModel>CODE}",
                                value: "{oBrModel>TEXT}",
                                type: "Active"
                            })
                        }
                    });

                    that.getView().addDependent(that.valueHelpBranch);
                }

                that.valueHelpBranch.open();
            },

            // Spouse Name Get Call
            onchangePFNum: function (oEvent) {
                sap.ui.core.BusyIndicator.show(0);

                var PFNumSpouse = oEvent.getSource().getValue();
                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.callFunction("/ValueHelp", {
                    urlParameters: {
                        Pernr: PFNumSpouse,
                        Flag: "S",
                        Zone: '',
                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();

                        oSpouseDetails.setData(oData.results[0]);
                    },
                    error: (that._fBackEndInvocationError)
                })
            },

            // Scale Name Get Call
            onScale: function (oEvent) {
                sap.ui.core.BusyIndicator.show(0);

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.callFunction("/ValueHelp", {
                    urlParameters: {
                        Pernr: sPernr,
                        Flag: "V",
                        Zone: '',
                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        oScaleModel.setData(oData.results);
                        that._getScaleVH();
                    },
                    error: (that._fBackEndInvocationError)
                })
            },


            _getScaleVH: function (oEvent) {

                if (!that.valueHelpScale) {
                    that.valueHelpScale = new sap.m.SelectDialog({
                        title: 'Scale',
                        contentHeight: '30%',
                        contentWidth: '30%',
                        search: function (oEvent) {
                            var sValue = oEvent.getParameter("value");
                            if (/\d/.test(sValue)) { //If condition to check whether the value contains numbers or not.
                                var oFilter = new Filter("CODE", FilterOperator.Contains, sValue);
                            } else {
                                var oFilter = new Filter("TEXT", FilterOperator.Contains, sValue);
                            }
                            var oBinding = oEvent.getParameter("itemsBinding");
                            oBinding.filter([oFilter]);
                        },
                        confirm: function (oEvent) {

                            oTabModel.getProperty("/")[iTableRowIndex].ScaleAvailFacility = oEvent.getParameters().selectedItem.getProperty("label");

                            oTabModel.refresh();
                            oTabModel.updateBindings();
                            // that.valueHelpScale.destroy();

                        },
                        items: {
                            path: 'oScaleModel>/',
                            template: new sap.m.DisplayListItem({
                                label: '{oScaleModel>CODE}',
                                value: '{oScaleModel>TEXT}',
                                type: 'Active'
                            })
                        }
                    });

                    that.getView().addDependent(that.valueHelpScale);
                }

                that.valueHelpScale.open();
            },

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

            // Nav Back to common view
            onPressNavBack: function () {
                var oHistory = History.getInstance();
                var sPreviousHash = oHistory.getPreviousHash();

                if (sPreviousHash !== undefined) {
                    window.history.go(-1);
                } else {
                    this.getOwnerComponent().getRouter().navTo("overView");
                }
            },

            // Payload 
            onPressSubmit: function () {
                var oPayload = {};
                oPayload.Attachment = [];

                //Req ID
                if (sReqid) {              // commented by Ram on 06-05-2026 as per functional request always created with new request id
                    sReqid = sReqid;
                } else {                  // End
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oDatTime = oFormatDate.format(oDatTime1);

                    if (sOtherPernr !== "") { //otherPernr
                        sReqid = "FRS" + oDatTime + sOtherPernr;
                    } else { //pernr
                        sReqid = "FRS" + oDatTime + sPernr;
                    }
                }

                // Table Validation
                var table = this.getView().byId("idReqTable").getModel("oTabModel").getData();
                // for (let i = 0; i < table.length; i++){
                //     if (table[i].ItemIssueZone.length == "3") {
                //         var sMessage = "Kindly check your Zone Code";
                //         var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                //             .length;
                //         sap.m.MessageBox.error(sMessage, {
                //             styleClass: bCompact ? "sapUiSizeCompact" : "",
                //         });
                //         return;  
                //     }
                // }
                // for (let i = 0; i < table.length; i++){
                //     if (table[i].ItemIssueBranch.length == "3") {
                //         var sMessage = "Kindly Check your Branch Code";
                //         var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                //             .length;
                //         sap.m.MessageBox.error(sMessage, {
                //             styleClass: bCompact ? "sapUiSizeCompact" : "",
                //         });
                //         return;  
                //     }
                // }
                if (table.length > 0) {
                    if ((ReqText.includes('BR')) || (ReqText.includes('QU'))) {
                        for (let i = 0; i < table.length; i++) {
                            var TableRow = table[i];
                            if (TableRow.CategoryName == '' ||
                                TableRow.ItemName == '' ||
                                TableRow.BasicCost == '') {
                                var sMessage = "Please select Category Name, Item Name and Basic Cost before Submit.";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                        }
                    }
                }
                var tableInd = this.getView().byId("idReqTable").getSelectedIndices();
                for (var i = 0; i < table.length; i++) {
                    if (table[tableInd[i]] == table[i]) {
                        table[i].Flag = true;
                    }
                }

                //Only used for backend calculations in HD (10.08.2023)

                // uncommented and changes by Ram on 08-05-2026 and 
                if (ReqText.includes('HD')) {
                    oPayload = that.getView().getModel("oLocalMDL").getData();
                } else {
                    //  Header Data
                    // oPayload = that.getView().getModel("oLocalMDL").getData();
                    oPayload = that.getView().getModel("HeaderMDL").getData();
                    
                }

                //-------------end-------------------------------------------


                // Adii 13.04.2026

                // oPayload = JSON.parse(JSON.stringify(that.getView().getModel("oLocalMDL").getData() || {}));

                oPayload.Declaration = this.byId("idDeclare")?.getSelected() || false;
                oPayload.HistDeclaration1 = this.byId("idDecHD1")?.getSelected() || false;
                oPayload.HistDeclaration2 = this.byId("idDecHD2")?.getSelected() || false;
                oPayload.DeclarationDrVrs = this.byId("idDecDRVRS")?.getSelected() || false;
                oPayload.DeclarationQuot = this.byId("idDecQuo")?.getSelected() || false;

                oPayload.SpouseName = this.getView().getModel("oSpouseDetails").getProperty("/TEXT");

                oPayload.QuotationStatus = QuotationStatus;
                delete oPayload.History;
                delete oPayload.HistorySet;
                delete oPayload.ItemSet;
                delete oPayload.AttachmentSet;
                delete oPayload.__metadata;
                delete oPayload.__proto__;
                if (sDoExit) {
    const parts = sDoExit.split(".");
    if (parts.length === 3) {
        const [dd, mm, yyyy] = parts;
        // oPayload.DateOfExit = `${yyyy}-${mm}-${dd}T00:00:00`;  // commented by Ram on 30-05-2026 to change the date format as per the new requirement from functional team 
          oPayload.DateOfExit = `${dd}.${mm}.${yyyy}T00:00:00`;
    } else {
        oPayload.DateOfExit = null;
    }
} else {
    oPayload.DateOfExit = null;
}

// Object.keys(oPayload).forEach(function (key) {
//     if (key.toLowerCase().includes("date") && key !== "DateOfExit") {
//         let v = oPayload[key];
//         if (v) {
//             let d = new Date(v);
//             if (!isNaN(d)) {
//                 oPayload[key] = d.toISOString().split("T")[0] + "T00:00:00";
//             } else {
//                 oPayload[key] = null;
//             }
//         }
//     }
// });


                oPayload.Reqid = sReqid;
                oPayload.Pernr = sPernr;
                oPayload.ReqType = ReqText;
                
if (!ReqText.includes("VRS")) {
    delete oPayload.DateOfExit;
}

                // oPayload.DateOfExit = sDoExit;

                // oPayload.Name = this.getView().getModel("oLocalMDL").getProperty("/Name");
                // oPayload.CadreName = this.getView().getModel("oLocalMDL").getProperty("/CadreName");
                // oPayload.ZoneName = this.getView().getModel("oLocalMDL").getProperty("/ZoneName");
                // oPayload.BranchName = this.getView().getModel("oLocalMDL").getProperty("/BranchName");

                // oPayload.CurrentAttempts = this.getView().getModel("oLocalMDL").getProperty("/CurrentAttempts");
                // oPayload.EligibleAmount = this.getView().getModel("oLocalMDL").getProperty("/EligibleAmount");
                // oPayload.AvailedAmount = this.getView().getModel("oLocalMDL").getProperty("/AvailedAmount");
                // oPayload.AvailableBalance = this.getView().getModel("oLocalMDL").getProperty("/AvailableBalance");

                // oPayload.DateOfJoin = this.getView().getModel("oLocalMDL").getProperty("/DateOfJoin");
                // oPayload.DateOfConfirm = this.getView().getModel("oLocalMDL").getProperty("/DateOfConfirm");
                // oPayload.DateOfSuperann = this.getView().getModel("oLocalMDL").getProperty("/DateOfSuperann");
                // oPayload.DateOfPromotion = this.getView().getModel("oLocalMDL").getProperty("/DateOfPromotion");
                // oPayload.PresentPosting = this.getView().getModel("oLocalMDL").getProperty("/PresentPosting");
                // oPayload.Basic = this.getView().getModel("oLocalMDL").getProperty("/Basic");

                // oPayload.CircularNo = this.getView().getModel("oLocalMDL").getProperty("/CircularNo");
                // oPayload.CircularDate = this.getView().getModel("oLocalMDL").getProperty("/CircularDate");

                // oPayload.PlaceOfResd = this.getView().getModel("oLocalMDL").getProperty("/PlaceOfResd");
                // oPayload.StatusOfResd = this.getView().getModel("oLocalMDL").getProperty("/StatusOfResd");
                // oPayload.Emailid = this.getView().getModel("oLocalMDL").getProperty("/Emailid");

                // oPayload.SpousePlacePosting = this.getView().getModel("oLocalMDL").getProperty("/SpousePlacePosting");
                // oPayload.SpouseInBom = this.getView().getModel("oLocalMDL").getProperty("/SpouseInBom");

                // oPayload.TotalBasicCost = this.getView().getModel("oLocalMDL").getProperty("/TotalBasicCost");
                // oPayload.TotalGst = this.getView().getModel("oLocalMDL").getProperty("/TotalGst");
                // oPayload.TotalCost = this.getView().getModel("oLocalMDL").getProperty("/TotalCost");
                // oPayload.SpousePernr = this.getView().getModel("oLocalMDL").getProperty("/SpousePernr");

                // oPayload.Approver1 = this.getView().getModel("oLocalMDL").getProperty("/Approver1");
                // oPayload.Approver2 = this.getView().getModel("oLocalMDL").getProperty("/Approver2");
                // oPayload.CurrentApprovalLevel = this.getView().getModel("oLocalMDL").getProperty("/CurrentApprovalLevel");
                // oPayload.CurrentAttempts = this.getView().getModel("oLocalMDL").getProperty("/CurrentAttempts   ");
                // oPayload.NextApprover = this.getView().getModel("oLocalMDL").getProperty("/NextApprover");
                // oPayload.LevelsOfApproval = this.getView().getModel("oLocalMDL").getProperty("/LevelsOfApproval");
                // oPayload.LastApprovedBy = this.getView().getModel("oLocalMDL").getProperty("/LastApprovedBy");
                // oPayload.LastApprovedDate = this.getView().getModel("oLocalMDL").getProperty("/LastApprovedDate");
                // oPayload.NextApprover = this.getView().getModel("oLocalMDL").getProperty("/NextApprover");
                // oPayload.QuotationApprovalLevel = this.getView().getModel("oLocalMDL").getProperty("/QuotationApprovalLevel");
                // oPayload.QuotationApprover1 = this.getView().getModel("oLocalMDL").getProperty("/QuotationApprover1");
                // oPayload.QuotationApprover2 = this.getView().getModel("oLocalMDL").getProperty("/QuotationApprover2");
                // oPayload.QuotationSanctionDate1 = this.getView().getModel("oLocalMDL").getProperty("/QuotationSanctionDate1");
                // oPayload.QuotationSanctionDate2 = this.getView().getModel("oLocalMDL").getProperty("/QuotationSanctionDate2");

                oPayload.SpouseName = this.getView().getModel("oSpouseDetails").getProperty("/TEXT");
                oPayload.QuotationStatus = QuotationStatus;

                // oPayload.Declaration = this.getView().byId("idDeclare").getSelected();
                // oPayload.HistDeclaration1 = this.getView().byId("idDecHD1").getSelected();
                // oPayload.HistDeclaration2 = this.getView().byId("idDecHD2").getSelected();

                if (that.getView().getModel("oGlobalModel").getProperty("/NotHD")) {
                    if (!oPayload.Declaration) {
                        var sMessage = "Please tick the Declaration to Proceed.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }
                }

                // if (that.getView().getModel("oGlobalModel").getProperty("/HData")) {
                //     if (!oPayload.HistDeclaration1) {
                //         var sMessage = "Please tick the Declaration to Proceed.";
                //         var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                //         .length;
                //         sap.m.MessageBox.error(sMessage, {
                //             styleClass: bCompact ? "sapUiSizeCompact" : "",
                //         });
                //         return;                     
                //     }
                // }
                // if (that.getView().getModel("oGlobalModel").getProperty("/Declare2")) {
                //     if (!oPayload.HistDeclaration2) {
                //         var sMessage = "Please tick the Declaration to Proceed.";
                //         var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                //         .length;
                //         sap.m.MessageBox.error(sMessage, {
                //             styleClass: bCompact ? "sapUiSizeCompact" : "",
                //         });
                //         return;
                //     }
                // }
                debugger;
                if (that.getView().getModel("oGlobalModel").getProperty("/HData") == true && that.getView().getModel("oGlobalModel").getProperty("/Declare2") == false && !oPayload.HistDeclaration1) {
                    var sMessage = "Please tick the Declaration to Proceed.";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                } else if (that.getView().getModel("oGlobalModel").getProperty("/Declare2") == true && (!oPayload.HistDeclaration1 && !oPayload.HistDeclaration2)) {
                    var sMessage = "Please tick any of the given Declaration to Proceed.";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }
                if (that.getView().getModel("oGlobalModel").getProperty("/DRVRSDec")) {
                    if (!oPayload.DeclarationDrVrs) {
                        var sMessage = "Please tick the Declaration to Proceed.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }
                }
                if (that.getView().getModel("oGlobalModel").getProperty("/QuoDec")) {
                    if (!oPayload.DeclarationQuot) {
                        var sMessage = "Please tick the Declaration to Proceed.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }
                }

                if (!oPayload.Attachment) {
                    oPayload.Attachment = { results: [] };
                }


                //Attachments Payload
                var AttachmentType;
                if (ReqText.includes('BR') || ReqText.includes('HD')) {
                    AttachmentType = "";
                }
                else if (ReqText.includes('QU')) {
                    if (ReqText.includes('QU') && (QuotationStatus == "APPROVED")) {
                        AttachmentType = "BILL";
                        var QUAttachmentType = "QUOTATION";
                        // Table data
                        for (let i = 0; i < oTabModel.oData.length; i++) {
                            delete oTabModel.oData[i].Attach;
                        }
                    } else {
                        AttachmentType = "QUOTATION";
                        QUAttachmentType = "QUOTATION";
                    }
                }
                //initialize

                for (let i = 0; i < oTabModel.oData.length; i++) {
                    if (!oTabModel.oData[i].Attach) {
                        oTabModel.oData[i].Attach = {};
                    }
                }

                for (let i = 0; i < oTabModel.oData.length; i++) {

                    // var aFinalAttachArray = [];
                    if (oTabModel.oData[i].Attach !== undefined) {
                        if (oTabModel.oData[i].Attach.FileName) {
                            // var aAttachObjQ = {
                            //     Pernr: sPernr,
                            //     Reqid: sReqid,
                            //     ReqType: ReqText,
                            //     Rowno: (i + 1).toString(),
                            //     FileName: oTabModel.oData[i].Attach.FileName,
                            //     MimeType: oTabModel.oData[i].Attach.MimeType,
                            //     Value: oTabModel.oData[i].Attach.Value,
                            //     AttachmentType: QUAttachmentType,
                            // };
                            // aFinalAttachArray.push(aAttachObjQ);
                            // oPayload.Attachment.results = aFinalAttachArray;

                            oPayload.Attachment.results.push(
                                {
                                    Pernr: sPernr,
                                    Reqid: sReqid,
                                    ReqType: ReqText,
                                    Rowno: (i + 1).toString(),
                                    FileName: oTabModel.oData[i].Attach.FileName,
                                    MimeType: oTabModel.oData[i].Attach.MimeType,
                                    Value: oTabModel.oData[i].Attach.Value,
                                    AttachmentType: QUAttachmentType,
                                });
                        }


                        function onSubmit() {
                            let isAttachmentValid = true;

                            for (let i = 0; i < oTabModel.oData.length; i++) {
                                if (ReqText.includes('QU') && !oTabModel.oData[i].Attach.FileName) {
                                    isAttachmentValid = false;
                                    var msg = "Attachment is Mandatory for Quotation Reimbursement.";
                                    MessageBox.error(msg, {
                                        title: "Error"
                                    });
                                    break;
                                }
                            }

                            if (isAttachmentValid) {

                                console.log("Form submitted successfully!");
                            } else {
                                console.log("Form submission failed due to missing attachment.");
                            }
                        }



                    }

                    if (that.getView().getModel("oGlobalModel").getProperty("/BRAttach") === true) {
                        if (oTabModel.oData[i].BRAttach !== undefined) {
                            if (oTabModel.oData[i].BRAttach.FileName) {
                                // var aAttachObjR = {
                                //     Pernr: sPernr,
                                //     Reqid: sReqid,
                                //     ReqType: ReqText,
                                //     Rowno: (i + 1).toString(),
                                //     FileName: oTabModel.oData[i].BRAttach.FileName,
                                //     MimeType: oTabModel.oData[i].BRAttach.MimeType,
                                //     Value: oTabModel.oData[i].BRAttach.Value,
                                //     AttachmentType: AttachmentType,
                                // };
                                // aFinalAttachArray.push(aAttachObjR);
                                // oPayload.Attachment.results[i] = aFinalAttachArray;

                                oPayload.Attachment.results.push(
                                    {
                                        Pernr: sPernr,
                                        Reqid: sReqid,
                                        ReqType: ReqText,
                                        Rowno: (i + 1).toString(),
                                        FileName: oTabModel.oData[i].BRAttach.FileName,
                                        MimeType: oTabModel.oData[i].BRAttach.MimeType,
                                        Value: oTabModel.oData[i].BRAttach.Value,
                                        AttachmentType: AttachmentType,
                                    }
                                );
                            }
                        }
                    }
                    // if (ReqText.includes('BR') && oTabModel.oData[i].BRAttach.FileName == undefined) {
                    //     var msg = "Attachment is Mandatory for Bill Reimbursement.";
                    //     MessageBox.error(msg, {
                    //         title: "Error"
                    //     });
                    //     return;
                    // }
                }

                // Table data
                for (let i = 0; i < oTabModel.oData.length; i++) {
                    delete oTabModel.oData[i].Attach;
                    delete oTabModel.oData[i].BRAttach;
                    delete oTabModel.oData[i].IgstEnabled;
                    delete oTabModel.oData[i].CgstEnabled;
                    delete oTabModel.oData[i].SgstEnabled;
                }
                //DR selected request to be sent to payload... (20.06.2023)
                if (ReqText.includes('DR')) {

                    var oTab, aSelectedPaths = [], aFilteredData = [];

                    // aSelectedPaths = this.getView().byId("idReqTable").getSelectedContextPaths(); //calculate index of selected row for mtable
                    oTab = this.getView().byId("idReqTable");
                    var sindices = oTab.getSelectedIndices();

                    for (var i = 0; i < sindices.length; i++) {
                        aSelectedPaths = (oTab.getBinding("rows").aIndices[sindices[i]]);
                        aFilteredData.push(oTab.getModel("oTabModel").getData()[aSelectedPaths]);
                    }
                    // aSelectedPaths = aSelectedPaths.map(row => parseInt(row.substr(1))); //getting the path as an integer for mtable

                    // aData = this.getView().byId("idReqTable").getModel('oTabModel').getData(); for mtable

                    // aFilteredData = aData.filter((val, ind, res) => aSelectedPaths.includes(ind)); //pushing the selected rows into an array for mtable


                    aFilteredData.map(function (row) {
                        if (row.DateOfRestoration === '' || row.DateOfRestoration === null) {
                            row.DateOfRestoration = new Date();
                            that.getView().getModel("oTabModel").setProperty("/DateOfRestoration", row.DateOfRestoration); // Date of Restoration to be sent in payload
                        }
                    });
                    if (sindices.length !== 0) {
                        oPayload.Item = aFilteredData; //if "DR" the selected listItems to be pushed in payload
                    } else {
                        var sMessage = "Please select an Item before submitting the request";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }
                }
                else if (ReqText.includes('BR') || ReqText.includes('QU') || ReqText.includes('HD')) {
                    // Adii (04.04.2026)
                    var oModel = that.getView().getModel("oTabModel");
                    var tabData = oModel.getProperty("/");

                    if (!Array.isArray(tabData)) {
                        tabData = Object.values(tabData || {});
                    }

                    tabData.forEach(function (row) {

                        if (!row.BasicCost || row.BasicCost.trim() === "") {
                            row.BasicCost = "0.00";
                        }

                        row.Sgst = row.Sgst && row.Sgst !== "" ? row.Sgst : "0.00";
                        row.Cgst = row.Cgst && row.Cgst !== "" ? row.Cgst : "0.00";
                        row.Igst = row.Igst && row.Igst !== "" ? row.Igst : "0.00";
                    });

                    oModel.setProperty("/", tabData);
                    oPayload.Item = tabData;
                }
                else {
                    oPayload.Item = oTabModel.oData;
                }

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);
// console.log(JSON.parse(JSON.stringify(oPayload)));
                oBackEndModel.create("/HeaderSet", oPayload, {
                    success: (this._fupdateSubmitSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },

            // Submit Call Success
            _fupdateSubmitSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request has been Submitted Successfully!", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("overView");

                            }
                        }
                    });
                } else {
                    var sMsg = "Error occured at backend: unable to update";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }
            }
        });
    });
